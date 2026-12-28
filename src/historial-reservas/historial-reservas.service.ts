import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EstadoReserva } from '../database/enums/shared.enums';
import {
  HistorialReserva,
  HistorialReservaDocument,
} from '../database/schemas/historial-reserva.schema';
import { CreateHistorialReservaDto } from './dto/create-historial-reserva.dto';
import { QueryHistorialReservaDto } from './dto/query-historial-reserva.dto';

@Injectable()
export class HistorialReservasService {
  constructor(
    @InjectModel(HistorialReserva.name)
    private readonly historialReservaModel: Model<HistorialReservaDocument>,
  ) {}

  async create(
    dto: CreateHistorialReservaDto,
  ): Promise<HistorialReservaDocument> {
    const registro = new this.historialReservaModel({
      ...dto,
      estadoNuevo: dto.estadoNuevo ?? EstadoReserva.RESERVADA,
    });
    return registro.save();
  }

  async findAll(
    query: QueryHistorialReservaDto,
  ): Promise<HistorialReservaDocument[]> {
    const filter: QueryHistorialReservaDto = {};

    if (query.reservaId !== undefined) {
      filter.reservaId = query.reservaId;
    }
    if (query.usuarioId !== undefined) {
      filter.usuarioId = query.usuarioId;
    }
    if (query.parqueaderoId !== undefined) {
      filter.parqueaderoId = query.parqueaderoId;
    }
    if (query.estadoNuevo !== undefined) {
      filter.estadoNuevo = query.estadoNuevo;
    }

    return this.historialReservaModel
      .find(filter)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByReserva(reservaId: number): Promise<HistorialReservaDocument[]> {
    if (!Number.isInteger(reservaId) || reservaId <= 0) {
      throw new BadRequestException(
        'reservaId debe ser un numero entero positivo',
      );
    }

    return this.historialReservaModel
      .find({ reservaId })
      .sort({ createdAt: -1 })
      .exec();
  }
}
