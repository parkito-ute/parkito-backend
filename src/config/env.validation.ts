import { plainToInstance } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';

export class VariablesEntorno {
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsNotEmpty()
  FRONTEND_URL: string = 'http://localhost:5173';

  @IsString()
  @IsNotEmpty()
  DB_HOST: string = 'localhost';

  @IsInt()
  @Min(1)
  @Max(65535)
  DB_PORT: number = 5432;

  @IsString()
  @IsNotEmpty()
  DB_USER: string;

  @IsString()
  @IsNotEmpty()
  DB_PASSWORD: string;

  @IsString()
  @IsNotEmpty()
  DB_NAME: string = 'parkito';

  @IsString()
  @IsNotEmpty()
  MONGO_URI: string = 'mongodb://localhost:27017/parkito';

  // Firma las sesiones: quien lo conozca puede hacerse pasar por cualquiera
  @IsString()
  @MinLength(32)
  JWT_SECRET: string;
}

// Detiene el arranque con un mensaje claro si falta configuracion en .env
export function validarEntorno(
  config: Record<string, unknown>,
): VariablesEntorno {
  const variables = plainToInstance(
    VariablesEntorno,
    {
      ...config,
      ...(config.PORT !== undefined && { PORT: Number(config.PORT) }),
      ...(config.DB_PORT !== undefined && { DB_PORT: Number(config.DB_PORT) }),
    },
    { exposeDefaultValues: true },
  );

  const errores = validateSync(variables);
  if (errores.length > 0) {
    const nombres = errores.map((error) => error.property).join(', ');
    throw new Error(
      `Variables de entorno faltantes o no validas: ${nombres}. Revisa .env.example`,
    );
  }

  return variables;
}
