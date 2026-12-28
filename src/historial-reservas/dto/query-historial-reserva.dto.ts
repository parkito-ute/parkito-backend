import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { EstadoReserva } from '../../database/enums/shared.enums';

export class QueryHistorialReservaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  reservaId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  usuarioId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  parqueaderoId?: number;

  @IsOptional()
  @IsEnum(EstadoReserva)
  estadoNuevo?: EstadoReserva;
}
