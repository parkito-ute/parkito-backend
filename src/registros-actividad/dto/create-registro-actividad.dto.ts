import {
  IsInt,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateRegistroActividadDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  usuarioId?: number;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  accion: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  entidad: string;

  @IsOptional()
  @IsInt()
  @IsPositive()
  entidadId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  detalle?: string;

  @IsOptional()
  @IsObject()
  metadatos?: Record<string, unknown>;
}
