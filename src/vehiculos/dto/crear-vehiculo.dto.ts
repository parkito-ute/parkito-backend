import { Transform } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Recortar } from '../../common/validadores/recortar.decorator';

export class CrearVehiculoDto {
  @IsInt()
  @IsPositive()
  idTipoVehiculo: number;

  // Se guarda sin guion: "abc-1234" y "ABC1234" son la misma placa
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string'
      ? value.replace(/[\s-]/g, '').toUpperCase()
      : value,
  )
  @Matches(/^[A-Z]{2,3}\d{3,4}[A-Z]?$/, { message: 'placa no es valida' })
  placa: string;

  @IsOptional()
  @Recortar()
  @IsString()
  @MaxLength(30)
  marca?: string | null;

  @IsOptional()
  @Recortar()
  @IsString()
  @MaxLength(20)
  color?: string | null;
}
