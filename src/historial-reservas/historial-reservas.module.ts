import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  HistorialReserva,
  HistorialReservaSchema,
} from '../database/schemas/historial-reserva.schema';
import { HistorialReservasController } from './historial-reservas.controller';
import { HistorialReservasService } from './historial-reservas.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HistorialReserva.name, schema: HistorialReservaSchema },
    ]),
  ],
  controllers: [HistorialReservasController],
  providers: [HistorialReservasService],
  exports: [HistorialReservasService],
})
export class HistorialReservasModule {}
