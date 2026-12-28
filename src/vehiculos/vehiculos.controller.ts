import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { Autenticado } from '../auth/decorators/autenticado.decorator';
import { UsuarioActual } from '../auth/decorators/usuario-actual.decorator';
import type { SesionUsuario } from '../auth/tokens.service';
import { ActualizarVehiculoDto } from './dto/actualizar-vehiculo.dto';
import { CrearVehiculoDto } from './dto/crear-vehiculo.dto';
import { VehiculosService } from './vehiculos.service';

@Autenticado()
@Controller('vehiculos')
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  @Get('tipos')
  listarTipos() {
    return this.vehiculosService.listarTipos();
  }

  @Get()
  listar(@UsuarioActual() sesion: SesionUsuario) {
    return this.vehiculosService.listar(sesion.idUsuario);
  }

  @Get(':id')
  obtener(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.vehiculosService.obtener(sesion.idUsuario, id);
  }

  @Post()
  crear(@UsuarioActual() sesion: SesionUsuario, @Body() dto: CrearVehiculoDto) {
    return this.vehiculosService.crear(sesion.idUsuario, dto);
  }

  @Patch(':id')
  actualizar(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarVehiculoDto,
  ) {
    return this.vehiculosService.actualizar(sesion.idUsuario, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  eliminar(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.vehiculosService.eliminar(sesion.idUsuario, id);
  }
}
