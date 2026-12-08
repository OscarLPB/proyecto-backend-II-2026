import { Body, Controller, Get, Post, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { VentaService } from './venta.service.js';
import { CreateVentaDto } from './dto/create-venta.dto.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';

@ApiTags('Ventas (POS)')
@Controller('venta')
export class VentaController {
  constructor(private readonly ventaService: VentaService) {}

  @Get()
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  findAll() {
    return this.ventaService.findAll();
  }

  @Post()
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  create(@Body() dto: CreateVentaDto, @Request() req: any) {
    const vendedorNombre = req.user?.nombre || req.user?.usuario || 'Vendedor';
    return this.ventaService.create(dto, vendedorNombre);
  }
}
