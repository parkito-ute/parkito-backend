import { IsOptional, IsString, MaxLength } from 'class-validator';
import { Recortar } from '../../common/validadores/recortar.decorator';

// La placa y el tipo no cambian: las reservas dependen de ellos
export class ActualizarVehiculoDto {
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
