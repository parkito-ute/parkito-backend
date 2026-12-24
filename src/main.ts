import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { configurarApp } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configurarApp(app);

  // Puerto del servidor
  const port = Number(app.get(ConfigService).get('PORT', 3000));

  await app.listen(port);

  console.log(`Parkito API: http://localhost:${port}/api`);
}

void bootstrap();
