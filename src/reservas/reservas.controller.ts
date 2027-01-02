import { Body, Controller, Post } from '@nestjs/common';
import { Autenticado } from '../auth/decorators/autenticado.decorator';
import { UsuarioActual } from '../auth/decorators/usuario-actual.decorator';
import type { SesionUsuario } from '../auth/tokens.service';
import { CrearReservaDto } from './dto/crear-reserva.dto';
import { ReservasService } from './reservas.service';

@Autenticado()
@Controller('reservas')
export class ReservasController {
  constructor(private readonly reservasService: ReservasService) {}

  @Post()
  crear(
    @UsuarioActual() sesion: SesionUsuario,
    @Body() dto: CrearReservaDto,
  ) {
    return this.reservasService.crear(sesion.idUsuario, dto);
  }
}