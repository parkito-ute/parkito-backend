import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomUUID } from 'node:crypto';
import { QueryFailedError, Repository } from 'typeorm';
import { CrearReservaDto } from './dto/crear-reserva.dto';
import { Reserva } from './entities/reserva.entity';

@Injectable()
export class ReservasService {
  constructor(
    @InjectRepository(Reserva)
    private readonly reservas: Repository<Reserva>,
  ) {}

    listar(idUsuario: number): Promise<Reserva[]> {
    return this.delUsuario(idUsuario)
      .orderBy('reserva.inicioPrevisto', 'DESC')
      .getMany();
  }

  async obtener(idUsuario: number, idReserva: number): Promise<Reserva> {
    const reserva = await this.delUsuario(idUsuario)
      .andWhere('reserva.idReserva = :idReserva', { idReserva })
      .getOne();
    if (!reserva) {
      throw new NotFoundException('La reserva no existe');
    }
    return reserva;
  }

    async extender(idUsuario: number, idReserva: number, minutos: number) {
    const reserva = await this.obtener(idUsuario, idReserva);
    if (!['RESERVADA', 'EN_USO'].includes(reserva.estado)) {
      throw new ConflictException('La reserva ya no se puede extender');
    }

    try {
      await this.reservas.query(
        'INSERT INTO extension_reserva (id_reserva, minutos) VALUES ($1, $2)',
        [idReserva, minutos],
      );
    } catch (error) {
      // P0001: el trigger detecta un cruce con otra reserva
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string }).code === 'P0001'
      ) {
        throw new ConflictException(error.driverError.message);
      }
      throw error;
    }

    const [{ total }] = await this.reservas.query(
      `SELECT SUM(minutos)::INT AS total
         FROM extension_reserva WHERE id_reserva = $1`,
      [idReserva],
    );
    const nuevoFin = new Date(reserva.finPrevisto.getTime() + total * 60_000);
    return { idReserva, minutosExtendidos: total, nuevoFin };
  }
    async registrarEntrada(idUsuario: number, idReserva: number) {
    await this.obtener(idUsuario, idReserva);
    // El estado va en la condicion para no registrar dos veces
    const { affected } = await this.reservas.update(
      { idReserva, estado: 'RESERVADA' },
      { estado: 'EN_USO', horaEntrada: new Date() },
    );
    if (!affected) {
      throw new ConflictException('La reserva no esta pendiente de entrada');
    }
    return this.obtener(idUsuario, idReserva);
  }

  async registrarSalida(idUsuario: number, idReserva: number) {
    await this.obtener(idUsuario, idReserva);
    const { affected } = await this.reservas.update(
      { idReserva, estado: 'EN_USO' },
      { estado: 'FINALIZADA', horaSalida: new Date() },
    );
    if (!affected) {
      throw new ConflictException('La reserva no tiene una entrada activa');
    }
    return this.obtener(idUsuario, idReserva);
  }
  // La reserva pertenece al dueno del vehiculo
  private delUsuario(idUsuario: number) {
    return this.reservas.createQueryBuilder('reserva').where(
      `reserva.id_vehiculo IN
         (SELECT id_vehiculo FROM vehiculo WHERE id_usuario = :idUsuario)`,
      { idUsuario },
    );
  }
   async crear(idUsuario: number, dto: CrearReservaDto): Promise<Reserva> {
    const inicio = new Date(dto.inicioPrevisto);
    const fin = new Date(dto.finPrevisto);
    if (fin <= inicio) {
      throw new BadRequestException('finPrevisto debe ser posterior al inicio');
    }

        // Solo se puede reservar con un vehiculo propio
    const propios: unknown[] = await this.reservas.query(
      'SELECT 1 FROM vehiculo WHERE id_vehiculo = $1 AND id_usuario = $2',
      [dto.idVehiculo, idUsuario],
    );
    if (propios.length === 0) {
      throw new NotFoundException('El vehiculo no existe');
    }
    // La tarifa depende del parqueadero del espacio y de su tipo de vehiculo
    const tarifas: { valor_hora: string }[] = await this.reservas.query(
      `SELECT t.valor_hora
         FROM espacio e
         JOIN tarifa t ON t.id_parqueadero = e.id_parqueadero
          AND t.id_tipo_vehiculo = e.id_tipo_vehiculo
        WHERE e.id_espacio = $1 AND e.habilitado`,
      [dto.idEspacio],
    );
    if (tarifas.length === 0) {
      throw new NotFoundException('Espacio no disponible o sin tarifa');
    }

    try {
      return await this.reservas.save(
        this.reservas.create({
          idVehiculo: dto.idVehiculo,
          idEspacio: dto.idEspacio,
          inicioPrevisto: inicio,
          finPrevisto: fin,
          valorHoraAplicado: tarifas[0].valor_hora,
          codigoQr: randomUUID(),
        }),
      );
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const { code } = error.driverError as { code?: string };
        // P0001: regla del trigger (horario cruzado o tipo de vehiculo)
        if (code === 'P0001') {
          throw new ConflictException(error.driverError.message);
        }
        if (code === '23503') {
          throw new NotFoundException('El vehiculo no existe');
        }
      }
      throw error;
    }
  }
}
