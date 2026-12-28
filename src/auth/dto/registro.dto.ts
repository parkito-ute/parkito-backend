import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Opcional } from '../../common/validadores/opcional.decorator';
import { Recortar } from '../../common/validadores/recortar.decorator';
import { Rol } from '../../usuarios/entities/usuario.entity';

// Ana@Correo.com y ana@correo.com son la misma cuenta
export const NormalizarCorreo = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

export class RegistroDto {
  @Recortar()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nombre: string;

  @Recortar()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  apellido: string;

  @NormalizarCorreo()
  @IsEmail()
  @MaxLength(100)
  correo: string;

  @Opcional()
  @Matches(/^\+?\d{7,14}$/, { message: 'telefono no es valido' })
  telefono?: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  clave: string;

  @Opcional()
  @IsEnum(Rol)
  rol?: Rol;
}
