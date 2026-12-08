import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rol, TipoRol } from './entities/rol.entity.js';

@Injectable()
export class RolService {
  constructor(
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
  ) {}

  findAll() {
    return this.rolRepo.find();
  }

  findByName(nombreRol: TipoRol) {
    return this.rolRepo.findOneBy({ nombreRol });
  }
}
