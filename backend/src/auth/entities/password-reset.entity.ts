import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity.js';

@Entity()
export class PasswordReset {
  @PrimaryGeneratedColumn()
  idReset: number;

  @Column()
  idUsuario: number;

  @Column()
  codigoHash: string;

  @Column({ type: 'timestamp' })
  expiraEn: Date;

  @Column({ default: false })
  usado: boolean;

  @Column({ default: 0 })
  intentos: number;

  @CreateDateColumn()
  creadoEn: Date;

  @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUsuario', referencedColumnName: 'idUsuario' })
  usuario: Relation<Usuario>;
}
