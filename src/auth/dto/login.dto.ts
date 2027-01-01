import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { NormalizarCorreo } from './registro.dto';

export class LoginDto {
  @NormalizarCorreo()
  @IsEmail()
  correo: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  clave: string;
}
