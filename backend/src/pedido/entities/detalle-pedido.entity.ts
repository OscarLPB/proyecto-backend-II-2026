import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Pedido } from './pedido.entity.js';
import { Prenda } from '../../prenda/entities/prenda.entity.js';

@Entity()
export class DetallePedido {
  @PrimaryGeneratedColumn()
  idDetallePedido: number;

  @Column()
  idPedido: number;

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

  @ManyToOne(() => Pedido, (pedido) => pedido.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idPedido', referencedColumnName: 'idPedido' })
  pedido: Relation<Pedido>;

  @ManyToOne(() => Prenda)
  @JoinColumn({ name: 'idPrenda', referencedColumnName: 'idPrenda' })
  prenda: Relation<Prenda>;
}
