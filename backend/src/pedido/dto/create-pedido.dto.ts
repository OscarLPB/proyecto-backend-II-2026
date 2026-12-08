import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsInt, IsOptional, IsString, Min, ValidateNested } from 'class-validator';

export class ItemPedidoDto {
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

export class CreatePedidoDto {
  @IsString()
  clienteNombre: string;

  @IsString()
  clienteTelefono: string;

  @IsOptional()
  @IsString()
  direccionEntrega?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  detalles: ItemPedidoDto[];
}
