import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class QueryResenaDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  parqueaderoId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  usuarioId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  reservaId?: number;
}
