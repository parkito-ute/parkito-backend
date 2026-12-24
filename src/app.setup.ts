import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErroresFilter } from './common/filters/errores.filter';

// Configuracion compartida por el servidor y las pruebas E2E
export function configurarApp(app: INestApplication): void {
  const configService = app.get(ConfigService);

  // Prefijo global de la API
  app.setGlobalPrefix('api');

  // Configuracion de CORS
  app.enableCors({
    origin: configService.get<string>('FRONTEND_URL', 'http://localhost:5173'),
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  // Validacion global de datos
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Formato comun de errores
  app.useGlobalFilters(new ErroresFilter());
}
