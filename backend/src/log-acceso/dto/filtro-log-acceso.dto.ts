import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EventoAcceso } from '../entities/log-acceso.entity.js';

export class FiltroLogAccesoDto {
  @IsOptional()
  @IsString()
  usuario?: string;

  @IsOptional()
  @IsEnum(EventoAcceso)
  evento?: EventoAcceso;
}
