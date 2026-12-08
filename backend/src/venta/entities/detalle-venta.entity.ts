import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Venta } from './venta.entity.js';
import { Prenda } from '../../prenda/entities/prenda.entity.js';

@Entity()
export class DetalleVenta {
  @PrimaryGeneratedColumn()
  idDetalleVenta: number;

  @Column()
  idVenta: number;

  @Column()
  idPrenda: number;

  @Column({ length: 120 })
  nombrePrenda: string;

  @Column({ length: 20 })
  talla: string;

  @Column({ length: 50 })
  color: string;

  @Column({ type: 'int' })
  cantidad: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  precioUnitario: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  subtotal: number;

  @ManyToOne(() => Venta, (venta) => venta.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idVenta', referencedColumnName: 'idVenta' })
  venta: Relation<Venta>;

  @ManyToOne(() => Prenda)
  @JoinColumn({ name: 'idPrenda', referencedColumnName: 'idPrenda' })
  prenda: Relation<Prenda>;
}
