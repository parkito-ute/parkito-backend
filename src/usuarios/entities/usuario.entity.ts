import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum Rol {
  USUARIO = 'USUARIO',
  PROPIETARIO = 'PROPIETARIO',
}

@Entity('usuario')
export class Usuario {
  @PrimaryGeneratedColumn({ name: 'id_usuario' })
  idUsuario: number;

  @Column({ length: 60 })
  nombre: string;

  @Column({ length: 60 })
  apellido: string;

  @Column({ length: 100, unique: true })
  correo: string;

  @Column({ type: 'varchar', length: 15, nullable: true })
  telefono: string | null;

  // select: false evita que el hash salga en una consulta por accidente
  @Column({ name: 'clave_hash', length: 255, select: false })
  claveHash: string;

  @Column({ type: 'varchar', length: 15, default: Rol.USUARIO })
  rol: Rol;
}
