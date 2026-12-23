import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ParqueaderoDocument = HydratedDocument<Parqueadero>;

export enum TipoVehiculo {
  AUTO = 'auto',
  MOTO = 'moto',
  CAMIONETA = 'camioneta',
  BICICLETA = 'bicicleta',
}

export enum DiaSemana {
  LUNES = 'lunes',
  MARTES = 'martes',
  MIERCOLES = 'miercoles',
  JUEVES = 'jueves',
  VIERNES = 'viernes',
  SABADO = 'sabado',
  DOMINGO = 'domingo',
}

@Schema({ _id: false })
export class Ubicacion {
  @Prop({ required: true, trim: true, maxlength: 200 })
  direccion: string;

  @Prop({ required: true, trim: true, maxlength: 100 })
  sector: string;

  @Prop({ required: true, trim: true, maxlength: 100, default: 'Quito' })
  ciudad: string;

  @Prop({ required: true, min: -90, max: 90 })
  latitud: number;

  @Prop({ required: true, min: -180, max: 180 })
  longitud: number;
}

export const UbicacionSchema = SchemaFactory.createForClass(Ubicacion);

@Schema({ _id: false })
export class HorarioAtencion {
  @Prop({ type: String, enum: Object.values(DiaSemana), required: true })
  dia: DiaSemana;

  @Prop({
    required: true,
    match: /^([01]\d|2[0-3]):[0-5]\d$/,
  })
  apertura: string;

  @Prop({
    required: true,
    match: /^([01]\d|2[0-3]):[0-5]\d$/,
  })
  cierre: string;

  @Prop({ default: false })
  cerrado: boolean;
}

export const HorarioAtencionSchema =
  SchemaFactory.createForClass(HorarioAtencion);

@Schema({ collection: 'parqueaderos', timestamps: true })
export class Parqueadero {
  @Prop({ required: true, trim: true, minlength: 3, maxlength: 120 })
  nombre: string;

  @Prop({ trim: true, maxlength: 500 })
  descripcion?: string;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  propietarioId: Types.ObjectId;

  @Prop({ type: UbicacionSchema, required: true })
  ubicacion: Ubicacion;

  @Prop({ type: [HorarioAtencionSchema], default: [] })
  horarios: HorarioAtencion[];

  @Prop({ required: true, min: 0 })
  tarifaHora: number;

  @Prop({ required: true, min: 1 })
  capacidadTotal: number;

  @Prop({
    type: [String],
    enum: Object.values(TipoVehiculo),
    default: [TipoVehiculo.AUTO],
  })
  tiposVehiculo: TipoVehiculo[];

  @Prop({ type: [String], default: [] })
  servicios: string[];

  @Prop({ default: true })
  activo: boolean;
}

export const ParqueaderoSchema = SchemaFactory.createForClass(Parqueadero);

ParqueaderoSchema.index({ 'ubicacion.ciudad': 1, 'ubicacion.sector': 1 });
ParqueaderoSchema.index({ propietarioId: 1 });
ParqueaderoSchema.index({ activo: 1 });
