import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Usuario } from './entities/usuario.entity.js';
import { CreateUsuarioDto } from './dto/create-usuario.dto.js';
import { UsuarioRol } from '../usuario_rol/entities/usuario_rol.entity.js';
import { Rol, TipoRol } from '../rol/entities/rol.entity.js';

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(UsuarioRol)
    private readonly usuarioRolRepo: Repository<UsuarioRol>,
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
  ) {}

  async create(dto: CreateUsuarioDto) {
    const existe = await this.findOneByEmail(dto.email);
    if (existe) {
      throw new BadRequestException('El email ya está registrado');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    return this.createHashed({ ...dto, password: passwordHash });
  }

  async createHashed(dto: CreateUsuarioDto & { password: string }) {
    const username = dto.username?.trim() || dto.email.split('@')[0].slice(0, 35);
    const usuario = this.usuarioRepo.create({
      nombre: dto.nombre.trim(),
      username,
      email: dto.email.trim().toLowerCase(),
      password: dto.password,
    });
    const saved = await this.usuarioRepo.save(usuario);

    // Asignar rol CLIENTE por defecto en registros públicos
    const rolCliente = await this.rolRepo.findOneBy({ nombreRol: TipoRol.CLIENTE });
    if (rolCliente) {
      await this.usuarioRolRepo.save(
        this.usuarioRolRepo.create({
          idUsuario: saved.idUsuario,
          idRol: rolCliente.idRol,
        }),
      );
    }

    return saved;
  }

  findOneByEmail(email: string): Promise<Usuario | null> {
    return this.usuarioRepo.findOneBy({ email: email.trim().toLowerCase() });
  }

  findOneByEmailWithRoles(email: string) {
    return this.usuarioRepo.findOne({
      where: { email: email.trim().toLowerCase() },
      relations: { roles: { rol: true } },
      select: {
        idUsuario: true,
        nombre: true,
        username: true,
        email: true,
        password: true,
        intentosFallidos: true,
        bloqueadoHasta: true,
        debeCambiarPassword: true,
        activo: true,
        roles: {
          idUsuarioRol: true,
          rol: {
            idRol: true,
            nombreRol: true,
          },
        },
      },
    });
  }

  findOneWithPassword(idUsuario: number) {
    return this.usuarioRepo.findOne({
      where: { idUsuario },
      select: { idUsuario: true, password: true },
    });
  }

  async findAll() {
    const usuarios = await this.usuarioRepo.find({
      relations: { roles: { rol: true } },
      order: { idUsuario: 'ASC' },
    });
    return usuarios.map(({ roles, ...u }) => ({
      ...u,
      roles: roles.map((r) => r.rol.nombreRol),
    }));
  }

  async updateTries(idUsuario: number, intentos: number, bloqueadoHasta: Date | null) {
    await this.usuarioRepo.update(idUsuario, {
      intentosFallidos: intentos,
      bloqueadoHasta,
    });
  }

  async updatePassword(idUsuario: number, passwordHash: string, debeCambiarPassword = false) {
    const res = await this.usuarioRepo.update(idUsuario, {
      password: passwordHash,
      debeCambiarPassword,
    });
    if (!res.affected) throw new NotFoundException('Usuario no encontrado');
  }
}
