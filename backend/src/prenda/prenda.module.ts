import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Prenda } from './entities/prenda.entity.js';
import { Categoria } from '../categoria/entities/categoria.entity.js';
import { PrendaService } from './prenda.service.js';
import { PrendaController } from './prenda.controller.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Prenda, Categoria]), AuthModule],
  controllers: [PrendaController],
  providers: [PrendaService],
  exports: [PrendaService, TypeOrmModule],
})
export class PrendaModule {}
