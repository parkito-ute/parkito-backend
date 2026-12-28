import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class QueryRegistroActividadDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  usuarioId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  accion?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  entidad?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  entidadId?: number;
}
