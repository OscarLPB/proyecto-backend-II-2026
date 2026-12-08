import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Prenda } from '../../prenda/entities/prenda.entity.js';

@Entity()
export class Categoria {
  @PrimaryGeneratedColumn()
  idCategoria: number;

  @Column({ length: 50, unique: true })
  nombre: string;

  @Column({ length: 200, nullable: true })
  descripcion: string;

  @OneToMany(() => Prenda, (prenda) => prenda.categoria)
  prendas: Relation<Prenda[]>;
}
