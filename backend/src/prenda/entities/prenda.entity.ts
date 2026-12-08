import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Categoria } from '../../categoria/entities/categoria.entity.js';

export interface VarianteColorJson {
  color: string;
  colorHex: string;
  imagen: string;
  stock: number;
}

@Entity()
export class Prenda {
  @PrimaryGeneratedColumn()
  idPrenda: number;

  @Column({ length: 30, unique: true })
  codigo: string;

  @Column({ length: 120 })
  nombre: string;

  @Column({ length: 120, default: 'Estándar' })
  material: string;

  @Column({ type: 'jsonb', default: ['Estándar'] })
  tallasDisponibles: string[];

  @Column({ length: 20, default: 'Estándar' })
  talla: string;

  @Column({ length: 50 })
  color: string;

  @Column({ length: 255 })
  imagen: string;

  @Column({ type: 'jsonb', default: [] })
  variantes: VarianteColorJson[];

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioCompra: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioVenta: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Column({ type: 'int', default: 4 })
  stockMinimo: number;

  // Eliminación lógica (Soft Delete - Req. 3)
  @Column({ default: true })
  activo: boolean;

  @Column({ type: 'timestamp', nullable: true })
  eliminadoEn: Date | null;

  @CreateDateColumn()
  fechaRegistro: Date;

  @Column()
  idCategoria: number;

  @ManyToOne(() => Categoria, (categoria) => categoria.prendas, { eager: true })
  @JoinColumn({ name: 'idCategoria', referencedColumnName: 'idCategoria' })
  categoria: Relation<Categoria>;
}
