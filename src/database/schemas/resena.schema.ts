import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ResenaDocument = HydratedDocument<Resena>;

const enteroPositivo = {
  validator: (value: number) => Number.isInteger(value) && value > 0,
  message: 'El identificador de PostgreSQL debe ser un entero positivo',
};

@Schema({ collection: 'resenas', timestamps: true })
export class Resena {
  @Prop({ type: Number, required: true, min: 1, validate: enteroPositivo })
  usuarioId: number;

  @Prop({ type: Number, required: true, min: 1, validate: enteroPositivo })
  parqueaderoId: number;

  @Prop({ type: Number, min: 1, validate: enteroPositivo })
  reservaId?: number;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  calificacion: number;

  @Prop({ type: String, trim: true, maxlength: 500 })
  comentario?: string;
}

export const ResenaSchema = SchemaFactory.createForClass(Resena);

ResenaSchema.index({ parqueaderoId: 1, createdAt: -1 });
ResenaSchema.index({ usuarioId: 1, parqueaderoId: 1 });
ResenaSchema.index(
  { reservaId: 1 },
  {
    unique: true,
    partialFilterExpression: { reservaId: { $type: 'number' } },
  },
);
