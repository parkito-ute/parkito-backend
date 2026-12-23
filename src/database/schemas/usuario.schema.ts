import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UsuarioDocument = HydratedDocument<Usuario>;

export enum RolUsuario {
  CLIENTE = 'cliente',
  PROPIETARIO = 'propietario',
  ADMIN = 'admin',
}

@Schema({ collection: 'usuarios', timestamps: true })
export class Usuario {
  @Prop({ required: true, trim: true, minlength: 2, maxlength: 100 })
  nombre: string;

  @Prop({
    required: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  })
  email: string;

  @Prop({ trim: true, maxlength: 20 })
  telefono?: string;

  @Prop({
    type: String,
    enum: Object.values(RolUsuario),
    default: RolUsuario.CLIENTE,
  })
  rol: RolUsuario;

  @Prop({ default: true })
  activo: boolean;
}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);

UsuarioSchema.index({ email: 1 }, { unique: true });
UsuarioSchema.index({ rol: 1 });
