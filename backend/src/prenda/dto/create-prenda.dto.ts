import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class VarianteColorDto {
  @IsString()
  color: string;

  @IsString()
  colorHex: string;

  @IsString()
  imagen: string;

  @IsInt()
  @Min(0)
  stock: number;
}

export class CreatePrendaDto {
  @IsString()
  @MinLength(2)
  codigo: string;

  @IsString()
  @MinLength(2)
  nombre: string;

  @IsInt()
  idCategoria: number;

  @IsOptional()
  @IsString()
  material?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tallasDisponibles?: string[];

  @IsString()
  talla: string;

  @IsString()
  color: string;

  @IsOptional()
  @IsString()
  imagen?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VarianteColorDto)
  variantes?: VarianteColorDto[];

  @IsNumber()
  @Min(1)
  precioCompra: number;

  @IsNumber()
  @Min(1)
  precioVenta: number;

  @IsInt()
  @Min(0)
  stock: number;

  @IsInt()
  @Min(1)
  stockMinimo: number;
}
