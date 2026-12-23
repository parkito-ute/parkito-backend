import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { TipoVehiculo } from '../../database/schemas/parqueadero.schema';
import { HorarioAtencionDto, UbicacionDto } from './create-parqueadero.dto';

export class UpdateParqueaderoDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(120)
  nombre?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  descripcion?: string;

  @IsOptional()
  @IsMongoId()
  propietarioId?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => UbicacionDto)
  ubicacion?: UbicacionDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HorarioAtencionDto)
  horarios?: HorarioAtencionDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  tarifaHora?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  capacidadTotal?: number;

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
