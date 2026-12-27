import { IsDateString, IsInt, IsPositive } from 'class-validator';

export class CrearReservaDto {
  @IsInt()
  @IsPositive()
  idVehiculo!: number;

  @IsInt()
  @IsPositive()
  idEspacio!: number;

  @IsDateString()
  inicioPrevisto!: string;

  @IsDateString()
  finPrevisto!: string;
}
