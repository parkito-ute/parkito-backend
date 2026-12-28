import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Resena, ResenaDocument } from '../database/schemas/resena.schema';
import { CreateResenaDto } from './dto/create-resena.dto';
import { QueryResenaDto } from './dto/query-resena.dto';
import { UpdateResenaDto } from './dto/update-resena.dto';

@Injectable()
export class ResenasService {
  constructor(
    @InjectModel(Resena.name)
    private readonly resenaModel: Model<ResenaDocument>,
  ) {}

  async create(dto: CreateResenaDto): Promise<ResenaDocument> {
    try {
      const resena = new this.resenaModel(dto);
      return await resena.save();
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(
          `Ya existe una resena para la reserva ${dto.reservaId}`,
        );
      }
      throw error;
    }
  }

  async findAll(query: QueryResenaDto): Promise<ResenaDocument[]> {
    const filter: Partial<Record<keyof QueryResenaDto, number>> = {};

    if (query.parqueaderoId !== undefined) {
      filter.parqueaderoId = query.parqueaderoId;
    }
    if (query.usuarioId !== undefined) {
      filter.usuarioId = query.usuarioId;
    }
    if (query.reservaId !== undefined) {
      filter.reservaId = query.reservaId;
    }

    return this.resenaModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<ResenaDocument> {
    this.validateObjectId(id);

    const resena = await this.resenaModel.findById(id).exec();
    if (!resena) {
      throw new NotFoundException(`Resena con id ${id} no encontrada`);
    }

    return resena;
  }

  async update(id: string, dto: UpdateResenaDto): Promise<ResenaDocument> {
    this.validateObjectId(id);

    const resena = await this.resenaModel
      .findByIdAndUpdate(id, dto, {
        returnDocument: 'after',
        runValidators: true,
      })
      .exec();

    if (!resena) {
      throw new NotFoundException(`Resena con id ${id} no encontrada`);
    }

    return resena;
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    this.validateObjectId(id);

    const resena = await this.resenaModel.findByIdAndDelete(id).exec();
    if (!resena) {
      throw new NotFoundException(`Resena con id ${id} no encontrada`);
    }

    return { deleted: true, id };
  }

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El id ${id} no es un ObjectId valido`);
    }
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: unknown }).code === 11000
    );
  }
}
