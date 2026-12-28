import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  RegistroActividad,
  RegistroActividadSchema,
} from '../database/schemas/registro-actividad.schema';
import { RegistrosActividadController } from './registros-actividad.controller';
import { RegistrosActividadService } from './registros-actividad.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RegistroActividad.name, schema: RegistroActividadSchema },
    ]),
  ],
  controllers: [RegistrosActividadController],
  providers: [RegistrosActividadService],
  exports: [RegistrosActividadService],
})
export class RegistrosActividadModule {}
