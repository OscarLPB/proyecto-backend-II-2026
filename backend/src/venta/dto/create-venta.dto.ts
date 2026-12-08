import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class ItemVentaDto {
  @IsInt()
  idPrenda: number;

  @IsString()
  talla: string;

  @IsString()
  color: string;

  @IsInt()
  @Min(1)
  cantidad: number;
}

export class CreateVentaDto {
  @IsString()
  clienteNombre: string;

  @IsOptional()
  @IsString()
  clienteDocumento?: string;

  @IsString()
  metodoPago: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemVentaDto)
  detalles: ItemVentaDto[];
}
