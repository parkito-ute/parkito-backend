import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';
import { EstadoReserva } from '../../database/enums/shared.enums';

export class CreateHistorialReservaDto {
  @IsInt()
  @IsPositive()
  reservaId: number;

  @IsInt()
  @IsPositive()
  usuarioId: number;

  @IsInt()
  @IsPositive()
  parqueaderoId: number;

  @IsOptional()
  @IsEnum(EstadoReserva)
  estadoAnterior?: EstadoReserva;

  @IsOptional()
  @IsEnum(EstadoReserva)
  estadoNuevo?: EstadoReserva;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  motivo?: string;

  @IsOptional()
  @IsObject()
  metadatos?: Record<string, unknown>;
}
