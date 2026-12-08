import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { EstadoPedido, Pedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { VentaService } from '../venta/venta.service.js';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepo: Repository<Pedido>,
    private readonly dataSource: DataSource,
    private readonly ventaService: VentaService,
  ) {}

  findAll() {
    return this.pedidoRepo.find({ order: { idPedido: 'DESC' } });
  }

  findMine(idUsuario: number) {
    return this.pedidoRepo.find({
      where: { idUsuario },
      order: { idPedido: 'DESC' },
    });
  }

  async create(dto: CreatePedidoDto, idUsuario?: number) {
    return this.dataSource.transaction(async (manager) => {
      const count = await manager.count(Pedido);
      const numeroPedido = `PED-2026-${(count + 1).toString().padStart(3, '0')}`;

      let total = 0;
      const detalles: DetallePedido[] = [];

      for (const item of dto.detalles) {
        const prenda = await manager.findOneBy(Prenda, { idPrenda: item.idPrenda, activo: true });
        if (!prenda) throw new NotFoundException(`Prenda #${item.idPrenda} no disponible`);
        if (prenda.stock < item.cantidad) {
          throw new BadRequestException(`Stock insuficiente para ${prenda.nombre}`);
        }

        const precioUnit = Number(prenda.precioVenta);
        const subtotal = precioUnit * item.cantidad;
        total += subtotal;

        detalles.push(
          manager.create(DetallePedido, {
            idPrenda: prenda.idPrenda,
            nombrePrenda: prenda.nombre,
            talla: item.talla,
            color: item.color,
            cantidad: item.cantidad,
            precioUnitario: precioUnit,
            subtotal,
          }),
        );
      }

      const pedido = manager.create(Pedido, {
        numeroPedido,
        idUsuario: idUsuario ?? null,
        clienteNombre: dto.clienteNombre.trim(),
        clienteTelefono: dto.clienteTelefono.trim(),
        direccionEntrega: dto.direccionEntrega?.trim() || 'Recojo en tienda (Calle 7 y Jorge Carrasco)',
        estado: EstadoPedido.PENDIENTE,
        total,
        detalles,
      });

      return manager.save(Pedido, pedido);
    });
  }

  async despachar(id: number, vendedorNombre: string) {
    const pedido = await this.pedidoRepo.findOneBy({ idPedido: id });
    if (!pedido) throw new NotFoundException('Pedido no encontrado');
    if (pedido.estado !== EstadoPedido.PENDIENTE) {
      throw new BadRequestException('Este pedido ya fue procesado');
    }

    const venta = await this.ventaService.create(
      {
        clienteNombre: pedido.clienteNombre,
        clienteDocumento: pedido.clienteTelefono,
        metodoPago: 'Efectivo',
        detalles: pedido.detalles.map((d) => ({
          idPrenda: d.idPrenda,
          talla: d.talla,
          color: d.color,
          cantidad: d.cantidad,
        })),
      },
      vendedorNombre,
    );

    pedido.estado = EstadoPedido.ATENDIDO;
    await this.pedidoRepo.save(pedido);

    return { pedido, venta };
  }
}
