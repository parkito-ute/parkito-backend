import { TypeOrmModule } from '@nestjs/typeorm';
import { Reserva } from './entities/reserva.entity';
import { Module } from '@nestjs/common';
import { ReservasController } from './reservas.controller';
import { ReservasService } from './reservas.service';

@Module({
  controllers: [ReservasController],
  providers: [ReservasService],
  exports: [ReservasService],
  imports: [TypeOrmModule.forFeature([Reserva])],
})
export class ReservasModule {}
