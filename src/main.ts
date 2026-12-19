import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  // Prefijo global de la API
  app.setGlobalPrefix('api');

  // Configuracion de CORS
  app.enableCors({
    origin: configService.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    ),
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

  // Puerto del servidor
  const port = Number(configService.get('PORT', 3000));

  await app.listen(port);

  console.log(`Parkito API: http://localhost:${port}/api`);
}

bootstrap();
