import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import {
  DiaSemana,
  TipoVehiculo,
} from '../../database/schemas/parqueadero.schema';

export class UbicacionDto {
  @IsString()
  @MaxLength(200)
  direccion: string;

  @IsString()
  @MaxLength(100)
  sector: string;

  @IsString()
  @MaxLength(100)
  ciudad: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitud: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitud: number;
}

export class HorarioAtencionDto {
  @IsEnum(DiaSemana)
  dia: DiaSemana;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'apertura debe tener formato HH:mm',
  })
  apertura: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'cierre debe tener formato HH:mm',
  })
  cierre: string;

  @IsOptional()
  @IsBoolean()
  cerrado?: boolean;
}

export class CreateParqueaderoDto {
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @IsMongoId()
  propietarioId: string;

  @ValidateNested()
  @Type(() => UbicacionDto)
  ubicacion: UbicacionDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HorarioAtencionDto)
  horarios?: HorarioAtencionDto[];

  @IsNumber()
  @Min(0)
  tarifaHora: number;

  @IsNumber()
  @Min(1)
  capacidadTotal: number;

  @IsOptional()
  @IsArray()
  @IsEnum(TipoVehiculo, { each: true })
  tiposVehiculo?: TipoVehiculo[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  servicios?: string[];

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
