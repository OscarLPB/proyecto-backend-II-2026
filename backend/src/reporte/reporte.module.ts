import { Module } from '@nestjs/common';
import { ReporteService } from './reporte.service.js';
import { ReporteController } from './reporte.controller.js';
import { PrendaModule } from '../prenda/prenda.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [PrendaModule, AuthModule],
  controllers: [ReporteController],
  providers: [ReporteService],
})
export class ReporteModule {}
