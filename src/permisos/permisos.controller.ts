import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import { Autenticado } from '../auth/decorators/autenticado.decorator';
import { UsuarioActual } from '../auth/decorators/usuario-actual.decorator';
import type { SesionUsuario } from '../auth/tokens.service';
import { ResponderPermisoDto } from './dto/responder-permiso.dto';
import { PermisosService } from './permisos.service';

@Autenticado()
@Controller('permisos')
export class PermisosController {
  constructor(private readonly permisosService: PermisosService) {}

  @Get()
  listar(@UsuarioActual() sesion: SesionUsuario) {
    return this.permisosService.listar(sesion.idUsuario);
  }

  @Put(':id')
  responder(
    @UsuarioActual() sesion: SesionUsuario,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ResponderPermisoDto,
  ) {
    return this.permisosService.responder(sesion.idUsuario, id, dto.concedido);
  }
}
