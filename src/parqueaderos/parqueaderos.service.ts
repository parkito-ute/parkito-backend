import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import {
  Parqueadero,
  ParqueaderoDocument,
} from '../database/schemas/parqueadero.schema';
import { CreateParqueaderoDto } from './dto/create-parqueadero.dto';
import { UpdateParqueaderoDto } from './dto/update-parqueadero.dto';

@Injectable()
export class ParqueaderosService {
  constructor(
    @InjectModel(Parqueadero.name)
    private readonly parqueaderoModel: Model<ParqueaderoDocument>,
  ) {}

  async create(dto: CreateParqueaderoDto): Promise<ParqueaderoDocument> {
    const parqueadero = new this.parqueaderoModel(dto);
    return parqueadero.save();
  }

  async findAll(sector?: string): Promise<ParqueaderoDocument[]> {
    const filter = sector ? { 'ubicacion.sector': sector } : {};
    return this.parqueaderoModel.find(filter).exec();
  }

  async findOne(id: string): Promise<ParqueaderoDocument> {
    this.validateObjectId(id);

    const parqueadero = await this.parqueaderoModel.findById(id).exec();
    if (!parqueadero) {
      throw new NotFoundException(`Parqueadero con id ${id} no encontrado`);
    }

    return parqueadero;
  }

  async update(
    id: string,
    dto: UpdateParqueaderoDto,
  ): Promise<ParqueaderoDocument> {
    this.validateObjectId(id);

    const parqueadero = await this.parqueaderoModel
      .findByIdAndUpdate(id, dto, {
        returnDocument: 'after',
        runValidators: true,
      })
      .exec();

    if (!parqueadero) {
      throw new NotFoundException(`Parqueadero con id ${id} no encontrado`);
    }

    return parqueadero;
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    this.validateObjectId(id);

    const parqueadero = await this.parqueaderoModel
      .findByIdAndDelete(id)
      .exec();

    if (!parqueadero) {
      throw new NotFoundException(`Parqueadero con id ${id} no encontrado`);
    }

    return { deleted: true, id };
  }

  private validateObjectId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El id ${id} no es un ObjectId valido`);
    }
  }
}
