import { PartialType } from '@nestjs/mapped-types';
import { CreatePrendaDto } from './create-prenda.dto.js';

export class UpdatePrendaDto extends PartialType(CreatePrendaDto) {}
