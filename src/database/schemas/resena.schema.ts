import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ResenaDocument = HydratedDocument<Resena>;

@Schema({ collection: 'resenas', timestamps: true })
export class Resena {
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Parqueadero', required: true })
  parqueaderoId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Reserva' })
  reservaId?: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 5 })
  calificacion: number;

  @Prop({ trim: true, maxlength: 500 })
  comentario?: string;
}

export const ResenaSchema = SchemaFactory.createForClass(Resena);

ResenaSchema.index({ parqueaderoId: 1, createdAt: -1 });
ResenaSchema.index({ usuarioId: 1, parqueaderoId: 1 });
