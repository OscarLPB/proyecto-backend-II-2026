import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Prenda } from './entities/prenda.entity.js';
import { CreatePrendaDto } from './dto/create-prenda.dto.js';
import { UpdatePrendaDto } from './dto/update-prenda.dto.js';
import { Categoria } from '../categoria/entities/categoria.entity.js';

@Injectable()
export class PrendaService {
  constructor(
    @InjectRepository(Prenda)
    private readonly prendaRepo: Repository<Prenda>,
    @InjectRepository(Categoria)
    private readonly categoriaRepo: Repository<Categoria>,
  ) {}

  async findPublic() {
    const prendas = await this.prendaRepo.find({
      where: { activo: true },
      order: { idPrenda: 'ASC' },
    });
    return prendas.map(({ precioCompra: _oculto, ...rest }) => ({
      ...rest,
      precioCompra: 0,
      precioVenta: Number(rest.precioVenta),
    }));
  }

  async findAllForStaff(esAdmin: boolean) {
    const prendas = await this.prendaRepo.find({
      order: { idPrenda: 'ASC' },
    });
    return prendas.map((p) => ({
      ...p,
      precioCompra: esAdmin ? Number(p.precioCompra) : 0,
      precioVenta: Number(p.precioVenta),
    }));
  }

  async create(dto: CreatePrendaDto) {
    if (dto.precioVenta < dto.precioCompra) {
      throw new BadRequestException('El precio de venta no puede ser menor al precio de compra');
    }
    const categoria = await this.categoriaRepo.findOneBy({ idCategoria: dto.idCategoria });
    if (!categoria) throw new NotFoundException('Categoría no encontrada');

    const imgDefault =
      categoria.nombre === 'Chompas'
        ? '/assets/chompas/01_chompa_trenzas_guindo.jpg'
        : '/assets/poleras/01_polera_encaje_v_lila.jpg';

    const imagen = dto.imagen || imgDefault;
    const variantes =
      dto.variantes && dto.variantes.length > 0
        ? dto.variantes
        : [{ color: dto.color, colorHex: '#7A283A', imagen, stock: dto.stock }];

    const nueva = this.prendaRepo.create({
      ...dto,
      material: dto.material || 'Estándar',
      tallasDisponibles: dto.tallasDisponibles?.length ? dto.tallasDisponibles : [dto.talla],
      imagen,
      variantes,
    });
    return this.prendaRepo.save(nueva);
  }

  async update(id: number, dto: UpdatePrendaDto) {
    const prenda = await this.prendaRepo.findOneBy({ idPrenda: id });
    if (!prenda) throw new NotFoundException('Prenda no encontrada');

    const compra = dto.precioCompra ?? Number(prenda.precioCompra);
    const venta = dto.precioVenta ?? Number(prenda.precioVenta);
    if (venta < compra) {
      throw new BadRequestException('El precio de venta no puede ser menor al precio de compra');
    }

    if (dto.idCategoria !== undefined) {
      const cat = await this.categoriaRepo.findOneBy({ idCategoria: dto.idCategoria });
      if (!cat) throw new NotFoundException('Categoría no encontrada');
      prenda.categoria = cat;
      prenda.idCategoria = cat.idCategoria;
    }

    Object.assign(prenda, dto);

    // Mantener tallas y variante principal sincronizadas si se editan
    if (dto.talla && (!dto.tallasDisponibles || dto.tallasDisponibles.length === 0)) {
      if (!prenda.tallasDisponibles?.includes(dto.talla)) {
        prenda.tallasDisponibles = [dto.talla, ...(prenda.tallasDisponibles || [])];
      }
    }

    if (Array.isArray(prenda.variantes) && prenda.variantes.length > 0 && !dto.variantes) {
      const first = prenda.variantes[0];
      prenda.variantes = [
        {
          ...first,
          color: dto.color ?? first.color,
          imagen: dto.imagen ?? first.imagen,
          stock:
            dto.stock !== undefined && prenda.variantes.length === 1
              ? dto.stock
              : first.stock,
        },
        ...prenda.variantes.slice(1),
      ];
    }

    return this.prendaRepo.save(prenda);
  }

  async softDelete(id: number) {
    const prenda = await this.prendaRepo.findOneBy({ idPrenda: id });
    if (!prenda) throw new NotFoundException('Prenda no encontrada');
    prenda.activo = false;
    prenda.eliminadoEn = new Date();
    return this.prendaRepo.save(prenda);
  }

  async restore(id: number) {
    const prenda = await this.prendaRepo.findOneBy({ idPrenda: id });
    if (!prenda) throw new NotFoundException('Prenda no encontrada');
    prenda.activo = true;
    prenda.eliminadoEn = null;
    return this.prendaRepo.save(prenda);
  }
}
