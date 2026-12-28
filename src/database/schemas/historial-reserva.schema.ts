import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { EstadoReserva } from '../enums/shared.enums';

export type HistorialReservaDocument = HydratedDocument<HistorialReserva>;

const enteroPositivo = {
  validator: (value: number) => Number.isInteger(value) && value > 0,
  message: 'El identificador de PostgreSQL debe ser un entero positivo',
};

@Schema({ collection: 'historial_reservas', timestamps: true })
export class HistorialReserva {
  @Prop({ type: Number, required: true, min: 1, validate: enteroPositivo })
  reservaId: number;

  @Prop({ type: Number, required: true, min: 1, validate: enteroPositivo })
  usuarioId: number;

  @Prop({ type: Number, required: true, min: 1, validate: enteroPositivo })
  parqueaderoId: number;

  @Prop({ type: String, enum: Object.values(EstadoReserva) })
  estadoAnterior?: EstadoReserva;

  @Prop({
    type: String,
    enum: Object.values(EstadoReserva),
    required: true,
    default: EstadoReserva.RESERVADA,
  })
  estadoNuevo: EstadoReserva;

  @Prop({ type: String, trim: true, maxlength: 300 })
  motivo?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  metadatos?: Record<string, unknown>;
}

export const HistorialReservaSchema =
  SchemaFactory.createForClass(HistorialReserva);

HistorialReservaSchema.index({ reservaId: 1, createdAt: -1 });
HistorialReservaSchema.index({ usuarioId: 1, createdAt: -1 });
HistorialReservaSchema.index({ parqueaderoId: 1, estadoNuevo: 1 });
