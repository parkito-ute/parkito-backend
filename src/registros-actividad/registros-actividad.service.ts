import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  RegistroActividad,
  RegistroActividadDocument,
} from '../database/schemas/registro-actividad.schema';
import { CreateRegistroActividadDto } from './dto/create-registro-actividad.dto';
import { QueryRegistroActividadDto } from './dto/query-registro-actividad.dto';

@Injectable()
export class RegistrosActividadService {
  constructor(
    @InjectModel(RegistroActividad.name)
    private readonly registroActividadModel: Model<RegistroActividadDocument>,
  ) {}

  async create(
    dto: CreateRegistroActividadDto,
  ): Promise<RegistroActividadDocument> {
    const registro = new this.registroActividadModel(dto);
    return registro.save();
  }

  async findAll(
    query: QueryRegistroActividadDto,
  ): Promise<RegistroActividadDocument[]> {
    const filter: QueryRegistroActividadDto = {};

    if (query.usuarioId !== undefined) {
      filter.usuarioId = query.usuarioId;
    }
    if (query.accion !== undefined) {
      filter.accion = query.accion;
    }
    if (query.entidad !== undefined) {
      filter.entidad = query.entidad;
    }
    if (query.entidadId !== undefined) {
      filter.entidadId = query.entidadId;
    }

    return this.registroActividadModel
      .find(filter)
      .sort({ createdAt: -1 })
      .exec();
  }
}
