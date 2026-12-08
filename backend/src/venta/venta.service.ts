import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Venta } from './entities/venta.entity.js';
import { DetalleVenta } from './entities/detalle-venta.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';
import { CreateVentaDto } from './dto/create-venta.dto.js';

@Injectable()
export class VentaService {
  constructor(
    @InjectRepository(Venta)
    private readonly ventaRepo: Repository<Venta>,
    private readonly dataSource: DataSource,
  ) {}

  findAll() {
    return this.ventaRepo.find({ order: { idVenta: 'DESC' } });
  }

  async create(dto: CreateVentaDto, vendedorNombre: string) {
    return this.dataSource.transaction(async (manager) => {
      const count = await manager.count(Venta);
      const numeroNota = `NV-2026-${(count + 1).toString().padStart(3, '0')}`;

      let total = 0;
      const detallesACrear: DetalleVenta[] = [];

      for (const item of dto.detalles) {
        const prenda = await manager.findOneBy(Prenda, { idPrenda: item.idPrenda, activo: true });
        if (!prenda) {
          throw new NotFoundException(`Prenda #${item.idPrenda} no encontrada o dada de baja`);
        }
        if (prenda.stock < item.cantidad) {
          throw new BadRequestException(`Stock insuficiente para ${prenda.nombre}`);
        }
        if (Array.isArray(prenda.variantes) && prenda.variantes.length > 0) {
          const variante = prenda.variantes.find(
            (v) => v.color.toLowerCase() === item.color.toLowerCase(),
          );
          if (variante && variante.stock < item.cantidad) {
            throw new BadRequestException(
              `Stock insuficiente para ${prenda.nombre} en color ${item.color} (disponible: ${variante.stock})`,
            );
          }
        }

        const precioUnit = Number(prenda.precioVenta);
        const subtotal = precioUnit * item.cantidad;
        total += subtotal;

        prenda.stock -= item.cantidad;
        if (Array.isArray(prenda.variantes)) {
          prenda.variantes = prenda.variantes.map((v) =>
            v.color.toLowerCase() === item.color.toLowerCase()
              ? { ...v, stock: Math.max(0, v.stock - item.cantidad) }
              : v,
          );
        }
        await manager.save(Prenda, prenda);

        const det = manager.create(DetalleVenta, {
          idPrenda: prenda.idPrenda,
          nombrePrenda: prenda.nombre,
          talla: item.talla,
          color: item.color,
          cantidad: item.cantidad,
          precioUnitario: precioUnit,
          subtotal,
        });
        detallesACrear.push(det);
      }

      const venta = manager.create(Venta, {
        numeroNota,
        vendedor: vendedorNombre,
        clienteNombre: dto.clienteNombre.trim() || 'Cliente Mostrador',
        clienteDocumento: dto.clienteDocumento?.trim() || null,
        metodoPago: dto.metodoPago,
        total,
        detalles: detallesACrear,
      });

      return manager.save(Venta, venta);
    });
  }
}
