import { Controller, Get, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ReporteService } from './reporte.service.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';

@ApiTags('Reportes PDF')
@Controller('reporte')
export class ReporteController {
  constructor(private readonly reporteService: ReporteService) {}

  @Get('inventario')
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  async descargarInventario(@Res() res: Response) {
    const buffer = await this.reporteService.reporteInventario();
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Inventario_KatuStyle.pdf"',
      'Content-Length': buffer.length,
    });
    res.end(buffer);
  }
}
