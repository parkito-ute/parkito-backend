import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Parqueadero,
  ParqueaderoSchema,
} from '../database/schemas/parqueadero.schema';
import { ParqueaderosController } from './parqueaderos.controller';
import { ParqueaderosService } from './parqueaderos.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Parqueadero.name, schema: ParqueaderoSchema },
    ]),
  ],
  controllers: [ParqueaderosController],
  providers: [ParqueaderosService],
})
export class ParqueaderosModule {}
