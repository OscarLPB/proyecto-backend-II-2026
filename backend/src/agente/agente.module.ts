import { Module } from '@nestjs/common';
import { AgenteController } from './agente.controller.js';
import { AgenteService } from './agente.service.js';
import { PrendaModule } from '../prenda/prenda.module.js';
import { VentaModule } from '../venta/venta.module.js';
import { PedidoModule } from '../pedido/pedido.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [PrendaModule, VentaModule, PedidoModule, AuthModule],
  controllers: [AgenteController],
  providers: [AgenteService],
})
export class AgenteModule {}
