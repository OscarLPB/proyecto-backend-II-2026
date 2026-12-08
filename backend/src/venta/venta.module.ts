import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Venta } from './entities/venta.entity.js';
import { DetalleVenta } from './entities/detalle-venta.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';
import { VentaService } from './venta.service.js';
import { VentaController } from './venta.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Venta, DetalleVenta, Prenda]), AuthModule],
  controllers: [VentaController],
  providers: [VentaService],
  exports: [VentaService],
})
export class VentaModule {}
