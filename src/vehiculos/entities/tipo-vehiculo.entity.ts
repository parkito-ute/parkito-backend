import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('tipo_vehiculo')
export class TipoVehiculo {
  @PrimaryGeneratedColumn({ name: 'id_tipo_vehiculo' })
  idTipoVehiculo: number;

  @Column({ length: 30, unique: true })
  nombre: string;
}
