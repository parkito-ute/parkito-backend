import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { Autenticado } from '../auth/decorators/autenticado.decorator';
import { UsuarioActual } from '../auth/decorators/usuario-actual.decorator';
import type { SesionUsuario } from '../auth/tokens.service';
import { CrearReservaDto } from './dto/crear-reserva.dto';
import { ReservasService } from './reservas.service';
import { ExtenderReservaDto } from './dto/extender-reserva.dto';

@Autenticado()
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Get()
  listar(@UsuarioActual() sesion: SesionUsuario) {
    return this.reservasService.listar(sesion.idUsuario);
  }

  @Get(':id')
  obtener(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reservasService.obtener(sesion.idUsuario, id);
  }

  @Post()
  crear(@UsuarioActual() sesion: SesionUsuario, @Body() dto: CrearReservaDto) {
    return this.reservasService.crear(sesion.idUsuario, dto);
  }
  
  @Post(':id/extensiones')
  extender(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ExtenderReservaDto,
  ) {
    return this.reservasService.extender(sesion.idUsuario, id, dto.minutos);
  }
  
  @Post(':id/entrada')
  entrada(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reservasService.registrarEntrada(sesion.idUsuario, id);
  }

  @Post(':id/salida')
  salida(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.reservasService.registrarSalida(sesion.idUsuario, id);
  }
}