import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarVehiculoDto } from './dto/actualizar-vehiculo.dto';
import { CrearVehiculoDto } from './dto/crear-vehiculo.dto';
import { TipoVehiculo } from './entities/tipo-vehiculo.entity';
import { Vehiculo } from './entities/vehiculo.entity';

@Injectable()
export class VehiculosService {
  constructor(
    @InjectRepository(Vehiculo)
    private readonly vehiculos: Repository<Vehiculo>,
    @InjectRepository(TipoVehiculo)
    private readonly tipos: Repository<TipoVehiculo>,
  ) {}

  listarTipos(): Promise<TipoVehiculo[]> {
    return this.tipos.find({ order: { idTipoVehiculo: 'ASC' } });
  }

  listar(idUsuario: number): Promise<Vehiculo[]> {
    return this.vehiculos.find({
      where: { idUsuario },
      order: { idVehiculo: 'ASC' },
    });
  }

  // Filtrar por usuario impide ver o cambiar vehiculos de otra persona
  async obtener(idUsuario: number, idVehiculo: number): Promise<Vehiculo> {
    const vehiculo = await this.vehiculos.findOneBy({ idVehiculo, idUsuario });
    if (!vehiculo) {
      throw new NotFoundException('El vehiculo no existe');
    }
    return vehiculo;
  }

  async crear(idUsuario: number, dto: CrearVehiculoDto): Promise<Vehiculo> {
    const { idTipoVehiculo } = dto;
    if (!(await this.tipos.existsBy({ idTipoVehiculo }))) {
      throw new BadRequestException('El tipo de vehiculo no existe');
    }
    return this.vehiculos.save(this.vehiculos.create({ ...dto, idUsuario }));
  }

  async actualizar(
    idUsuario: number,
    idVehiculo: number,
    dto: ActualizarVehiculoDto,
  ): Promise<Vehiculo> {
    const vehiculo = await this.obtener(idUsuario, idVehiculo);
    return this.vehiculos.save(this.vehiculos.merge(vehiculo, dto));
  }

  async eliminar(idUsuario: number, idVehiculo: number): Promise<void> {
    // Si tiene reservas, la base lo impide y el filtro responde 409
    await this.vehiculos.remove(await this.obtener(idUsuario, idVehiculo));
  }
}
