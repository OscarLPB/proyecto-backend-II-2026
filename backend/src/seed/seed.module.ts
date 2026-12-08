import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from '../rol/entities/rol.entity.js';
import { Usuario } from '../usuario/entities/usuario.entity.js';
import { UsuarioRol } from '../usuario_rol/entities/usuario_rol.entity.js';
import { Categoria } from '../categoria/entities/categoria.entity.js';
import { Prenda } from '../prenda/entities/prenda.entity.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Rol, Usuario, UsuarioRol, Categoria, Prenda])],
  providers: [SeedService],
})
export class SeedModule {}
