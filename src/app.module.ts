import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validarEntorno } from './config/env.validation';
import { MongoModule } from './database/mongo.module';
import { PostgresModule } from './database/postgres.module';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { VehiculosModule } from './vehiculos/vehiculos.module';
import { TarifasModule } from './tarifas/tarifas.module';
import { EspaciosModule } from './espacios/espacios.module';
import { PermisosModule } from './permisos/permisos.module';
import { ReservasModule } from './reservas/reservas.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validarEntorno,
    }),
    PostgresModule,
    MongoModule,
    AuthModule,
    UsuariosModule,
    VehiculosModule,
    PermisosModule,
    TarifasModule,
    EspaciosModule,
    ReservasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
