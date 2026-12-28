import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateRegistroActividadDto } from './dto/create-registro-actividad.dto';
import { QueryRegistroActividadDto } from './dto/query-registro-actividad.dto';
import { RegistrosActividadService } from './registros-actividad.service';

@Controller('registros-actividad')
export class RegistrosActividadController {
  constructor(
    private readonly registrosActividadService: RegistrosActividadService,
  ) {}

  @Post()
  create(@Body() dto: CreateRegistroActividadDto) {
    return this.registrosActividadService.create(dto);
  }

  @Get()
  findAll(@Query() query: QueryRegistroActividadDto) {
    return this.registrosActividadService.findAll(query);
  }
}
