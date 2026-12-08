import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LogAccesoService } from './log-acceso.service.js';
import { FiltroLogAccesoDto } from './dto/filtro-log-acceso.dto.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';

@ApiTags('Auditoría y Logs de Acceso')
@Controller('log-acceso')
export class LogAccesoController {
  constructor(private readonly logAccesoService: LogAccesoService) {}

  @Get()
  @Auth([TipoRol.ADMIN])
  findAll(@Query() filtro: FiltroLogAccesoDto) {
    return this.logAccesoService.findAll(filtro);
  }
}
