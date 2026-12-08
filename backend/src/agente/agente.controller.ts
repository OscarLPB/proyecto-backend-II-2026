import { Body, Controller, Post, Request } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AgenteService } from './agente.service.js';
import { PreguntarAgenteDto } from './dto/preguntar-agente.dto.js';
import { Auth } from '../auth/decorators/auth.decorator.js';
import { TipoRol } from '../rol/entities/rol.entity.js';

@ApiTags('Agente IA (KatuBot)')
@Controller('agente')
export class AgenteController {
  constructor(private readonly agenteService: AgenteService) {}

  @Post('preguntar')
  @Auth([TipoRol.ADMIN, TipoRol.VENDEDOR])
  preguntar(@Body() dto: PreguntarAgenteDto, @Request() req: any) {
    const esAdmin = Boolean(req.user?.roles?.includes(TipoRol.ADMIN));
    const nombreUsuario = req.user?.nombre || req.user?.usuario || 'Usuario';
    return this.agenteService.responder({
      pregunta: dto.pregunta,
      historial: dto.historial,
      esAdmin,
      nombreUsuario,
    });
  }
}
