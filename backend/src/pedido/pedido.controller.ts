import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PedidoService } from './pedido.service.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';

@ApiTags('Pedidos Online')
@Controller('pedido')
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  @Get()
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  findAll() {
    return this.pedidoService.findAll();
  }

  @Get('mis-pedidos')
  @Auth([TipoRol.CLIENTE, TipoRol.ADMIN, TipoRol.VENDEDOR])
  findMine(@Request() req: any) {
    return this.pedidoService.findMine(req.user.idUsuario);
  }

  @Post()
  @Auth([TipoRol.CLIENTE, TipoRol.ADMIN, TipoRol.VENDEDOR])
  create(@Body() dto: CreatePedidoDto, @Request() req: any) {
    return this.pedidoService.create(dto, req.user?.idUsuario);
  }

  @Patch(':id/despachar')
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  despachar(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const vendedorNombre = req.user?.nombre || req.user?.usuario || 'Vendedor';
    return this.pedidoService.despachar(id, vendedorNombre);
  }
}
