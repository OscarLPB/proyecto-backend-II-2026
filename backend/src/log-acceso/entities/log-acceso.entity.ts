import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity.js';

export enum EventoAcceso {
  INGRESO_EXITOSO = 'INGRESO_EXITOSO',
  INTENTO_FALLIDO = 'INTENTO_FALLIDO',
  BLOQUEO_SEGURIDAD = 'BLOQUEO_SEGURIDAD',
  SALIDA_SISTEMA = 'SALIDA_SISTEMA',
  RECUPERACION_CLAVE = 'RECUPERACION_CLAVE',
}

@Entity('log_acceso')
export class LogAcceso {
  @PrimaryGeneratedColumn()
  idLogAcceso: number;

  @Column({ type: 'int', nullable: true })
  idUsuario: number | null;

  @Column({ length: 120 })
  usuarioEmail: string;

  @Column({ length: 45 })
  ip: string;

  @Column({ type: 'enum', enum: EventoAcceso })
  evento: EventoAcceso;

  @Column({ length: 50 })
  navegador: string;

  @Column({ type: 'text', nullable: true })
  userAgent: string | null;

  @CreateDateColumn()
  fechaHora: Date;

  @ManyToOne(() => Usuario, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'idUsuario', referencedColumnName: 'idUsuario' })
  usuario: Relation<Usuario> | null;
}
