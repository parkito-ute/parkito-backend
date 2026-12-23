import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ReservaDocument = HydratedDocument<Reserva>;

export enum EstadoReserva {
  PENDIENTE = 'pendiente',
  CONFIRMADA = 'confirmada',
  EN_CURSO = 'en_curso',
  FINALIZADA = 'finalizada',
  CANCELADA = 'cancelada',
}

@Schema({ collection: 'reservas', timestamps: true })
export class Reserva {
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Parqueadero', required: true })
  parqueaderoId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Espacio', required: true })
  espacioId: Types.ObjectId;

  @Prop({ required: true })
  fechaInicio: Date;

  @Prop({ required: true })
  fechaFin: Date;

  @Prop({ required: true, trim: true, uppercase: true, maxlength: 15 })
  placaVehiculo: string;

  @Prop({
    type: String,
    enum: Object.values(EstadoReserva),
    default: EstadoReserva.PENDIENTE,
  })
  estado: EstadoReserva;

  @Prop({ required: true, min: 0 })
  totalEstimado: number;
}

export const ReservaSchema = SchemaFactory.createForClass(Reserva);

ReservaSchema.index({ usuarioId: 1, fechaInicio: -1 });
ReservaSchema.index({ parqueaderoId: 1, estado: 1 });
ReservaSchema.index({ espacioId: 1, fechaInicio: 1, fechaFin: 1 });
