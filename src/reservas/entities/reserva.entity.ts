import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('reserva')
export class Reserva {
  @PrimaryGeneratedColumn({ name: 'id_reserva' })
  idReserva!: number;

  @Column({ name: 'id_vehiculo' })
  idVehiculo!: number;

  @Column({ name: 'id_espacio' })
  idEspacio!: number;

  @Column({ name: 'fecha_reserva', type: 'timestamp', insert: false })
  fechaReserva!: Date;

  @Column({ name: 'inicio_previsto', type: 'timestamp' })
  inicioPrevisto!: Date;

  @Column({ name: 'fin_previsto', type: 'timestamp' })
  finPrevisto!: Date;

  @Column({
    name: 'valor_hora_aplicado',
    type: 'decimal',
    precision: 6,
    scale: 2,
  })
  valorHoraAplicado!: string;

  @Column({ name: 'codigo_qr', length: 100, unique: true })
  codigoQr!: string;

  @Column({ length: 15, default: 'RESERVADA' })
  estado!: string;

  @Column({ name: 'hora_entrada', type: 'timestamp', nullable: true })
  horaEntrada!: Date | null;

  @Column({ name: 'hora_salida', type: 'timestamp', nullable: true })
  horaSalida!: Date | null;
}