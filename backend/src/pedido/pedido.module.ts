import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Pedido } from './entities/pedido.entity.js';
import { DetallePedido } from './entities/detalle-pedido.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';
import { PedidoService } from './pedido.service.js';
import { PedidoController } from './pedido.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { VentaModule } from '../venta/venta.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Pedido, DetallePedido, Prenda]), AuthModule, VentaModule],
  controllers: [PedidoController],
  providers: [PedidoService],
  exports: [PedidoService],
})
export class PedidoModule {}
