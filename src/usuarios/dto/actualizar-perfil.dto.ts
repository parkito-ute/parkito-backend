import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { Opcional } from '../../common/validadores/opcional.decorator';
import { Recortar } from '../../common/validadores/recortar.decorator';

export class ActualizarPerfilDto {
  @Opcional()
  @Recortar()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre?: string;

  @Opcional()
  @Recortar()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  apellido?: string;

  // Admite null para borrar el telefono
  @IsOptional()
  @Matches(/^\+?\d{7,14}$/, { message: 'telefono no es valido' })
  telefono?: string | null;
}
