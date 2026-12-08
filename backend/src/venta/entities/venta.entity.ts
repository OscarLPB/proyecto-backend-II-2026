import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { DetalleVenta } from './detalle-venta.entity.js';

@Entity()
export class Venta {
  @PrimaryGeneratedColumn()
  idVenta: number;

  @Column({ length: 30, unique: true })
  numeroNota: string;

  @CreateDateColumn()
  fecha: Date;

  @Column({ length: 80 })
  vendedor: string;

  @Column({ length: 100 })
  clienteNombre: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  clienteDocumento: string | null;

  @Column({ length: 40 })
  metodoPago: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @OneToMany(() => DetalleVenta, (detalle) => detalle.venta, { cascade: true, eager: true })
  detalles: Relation<DetalleVenta[]>;
}
