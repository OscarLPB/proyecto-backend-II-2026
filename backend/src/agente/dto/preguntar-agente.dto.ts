import { Type } from 'class-transformer';
import { IsArray, IsIn, IsOptional, IsString, MaxLength, MinLength, ValidateNested } from 'class-validator';

export class MensajeHistorialDto {
  @IsIn(['user', 'bot'])
  sender: 'user' | 'bot';

  @IsString()
  @MaxLength(2000)
  texto: string;
}

export class PreguntarAgenteDto {
  @IsString()
  @MinLength(2)
  @MaxLength(600)
  pregunta: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MensajeHistorialDto)
  historial?: MensajeHistorialDto[];
}
