import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateHistorialReservaDto } from './dto/create-historial-reserva.dto';
import { QueryHistorialReservaDto } from './dto/query-historial-reserva.dto';
import { HistorialReservasService } from './historial-reservas.service';

@Controller('historial-reservas')
export class HistorialReservasController {
  constructor(
    private readonly historialReservasService: HistorialReservasService,
  ) {}

  @Post()
  create(@Body() dto: CreateHistorialReservaDto) {
    return this.historialReservasService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryHistorialReservaDto) {
    return this.historialReservasService.findAll(query);
  }

  @Get('reserva/:reservaId')
  findByReserva(@Param('reservaId', ParseIntPipe) reservaId: number) {
    return this.historialReservasService.findByReserva(reservaId);
  }
}
