import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('vehiculo')
export class Vehiculo {
  @PrimaryGeneratedColumn({ name: 'id_vehiculo' })
  idVehiculo: number;

  @Column({ name: 'id_usuario' })
  idUsuario: number;

  @Column({ name: 'id_tipo_vehiculo' })
  idTipoVehiculo: number;

  @Column({ length: 8, unique: true })
  placa: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  marca: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  color: string | null;
}
