import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type RegistroActividadDocument = HydratedDocument<RegistroActividad>;

const enteroPositivo = {
  validator: (value: number) => Number.isInteger(value) && value > 0,
  message: 'El identificador de PostgreSQL debe ser un entero positivo',
};

@Schema({ collection: 'registros_actividad', timestamps: true })
export class RegistroActividad {
  @Prop({ type: Number, min: 1, validate: enteroPositivo })
  usuarioId?: number;

  @Prop({ type: String, required: true, trim: true, maxlength: 100 })
  accion: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 100 })
  entidad: string;

  @Prop({ type: Number, min: 1, validate: enteroPositivo })
  entidadId?: number;

  @Prop({ type: String, trim: true, maxlength: 500 })
  detalle?: string;

  @Prop({ type: MongooseSchema.Types.Mixed })
  metadatos?: Record<string, unknown>;
}

export const RegistroActividadSchema =
  SchemaFactory.createForClass(RegistroActividad);

RegistroActividadSchema.index({ entidad: 1, entidadId: 1, createdAt: -1 });
RegistroActividadSchema.index({ usuarioId: 1, createdAt: -1 });
RegistroActividadSchema.index({ accion: 1, createdAt: -1 });
