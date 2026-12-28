import { IsBoolean } from 'class-validator';

export class ResponderPermisoDto {
  @IsBoolean()
  concedido: boolean;
}
