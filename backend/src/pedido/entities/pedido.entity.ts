import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity.js';
import { DetallePedido } from './detalle-pedido.entity.js';

export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  ATENDIDO = 'ATENDIDO',
  CANCELADO = 'CANCELADO',
}

@Entity()
export class Pedido {
  @PrimaryGeneratedColumn()
  idPedido: number;

  @Column({ length: 30, unique: true })
  numeroPedido: string;

  @Column({ type: 'int', nullable: true })
  idUsuario: number | null;

  @Column({ length: 100 })
  clienteNombre: string;

  @Column({ length: 40 })
  clienteTelefono: string;

  @Column({ length: 180, default: 'Recojo en tienda (Calle 7 y Jorge Carrasco)' })
  direccionEntrega: string;

  @CreateDateColumn()
  fecha: Date;

  @Column({ type: 'enum', enum: EstadoPedido, default: EstadoPedido.PENDIENTE })
  estado: EstadoPedido;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'idUsuario', referencedColumnName: 'idUsuario' })
  usuario: Relation<Usuario> | null;

  @OneToMany(() => DetallePedido, (detalle) => detalle.pedido, { cascade: true, eager: true })
  detalles: Relation<DetallePedido[]>;
}
