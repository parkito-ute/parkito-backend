import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { TipoVehiculo } from './parqueadero.schema';

export type EspacioDocument = HydratedDocument<Espacio>;

export enum EstadoEspacio {
  DISPONIBLE = 'disponible',
  OCUPADO = 'ocupado',
  RESERVADO = 'reservado',
  MANTENIMIENTO = 'mantenimiento',
}

@Schema({ collection: 'espacios', timestamps: true })
export class Espacio {
  @Prop({ type: Types.ObjectId, ref: 'Parqueadero', required: true })
  parqueaderoId: Types.ObjectId;

  @Prop({ required: true, trim: true, uppercase: true, maxlength: 20 })
  codigo: string;

  @Prop({ default: 1, min: 0 })
  piso: number;

  @Prop({ type: String, enum: Object.values(TipoVehiculo), required: true })
  tipoVehiculo: TipoVehiculo;

  @Prop({
    type: String,
    enum: Object.values(EstadoEspacio),
    default: EstadoEspacio.DISPONIBLE,
  })
  estado: EstadoEspacio;
}

export const EspacioSchema = SchemaFactory.createForClass(Espacio);

EspacioSchema.index({ parqueaderoId: 1, codigo: 1 }, { unique: true });
EspacioSchema.index({ parqueaderoId: 1, estado: 1 });
