import * as os from 'node:os';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HistorialReservasModule } from './historial-reservas/historial-reservas.module';
import { RegistrosActividadModule } from './registros-actividad/registros-actividad.module';
import { ResenasModule } from './resenas/resenas.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>(
          'MONGO_URI',
          'mongodb://localhost:27017/parkito',
        ),
        // Evita fallo de dynamic import('os') en Jest/CommonJS con mongodb driver 7.x
        runtimeAdapters: { os },
      }),
    }),
    ResenasModule,
    HistorialReservasModule,
    RegistrosActividadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
