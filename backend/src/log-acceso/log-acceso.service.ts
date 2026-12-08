import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventoAcceso, LogAcceso } from './entities/log-acceso.entity.js';
import { detectarNavegador, limpiarIp } from './utils/acceso.utils.js';
import { FiltroLogAccesoDto } from './dto/filtro-log-acceso.dto.js';

@Injectable()
export class LogAccesoService {
  constructor(
    @InjectRepository(LogAcceso)
    private readonly logRepo: Repository<LogAcceso>,
  ) {}

  async registrar(params: {
    idUsuario?: number | null;
    usuarioEmail: string;
    evento: EventoAcceso;
    ip?: string;
    userAgent?: string;
  }) {
    const log = this.logRepo.create({
      idUsuario: params.idUsuario ?? null,
      usuarioEmail: params.usuarioEmail,
      evento: params.evento,
      ip: limpiarIp(params.ip),
      navegador: detectarNavegador(params.userAgent),
      userAgent: params.userAgent ?? null,
    });
    return this.logRepo.save(log);
  }

  async findAll(filtro: FiltroLogAccesoDto) {
    const qb = this.logRepo
      .createQueryBuilder('log')
      .orderBy('log.fechaHora', 'DESC')
      .take(150);

    if (filtro.evento) {
      qb.andWhere('log.evento = :evento', { evento: filtro.evento });
    }
    if (filtro.usuario) {
      qb.andWhere(
        '(LOWER(log.usuarioEmail) LIKE :q OR LOWER(log.ip) LIKE :q OR LOWER(log.navegador) LIKE :q)',
        { q: `%${filtro.usuario.toLowerCase()}%` },
      );
    }

    return qb.getMany();
  }
}
