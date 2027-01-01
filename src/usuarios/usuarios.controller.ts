import { Body, Controller, Get, Patch } from '@nestjs/common';
import { Autenticado } from '../auth/decorators/autenticado.decorator';
import { UsuarioActual } from '../auth/decorators/usuario-actual.decorator';
import type { SesionUsuario } from '../auth/tokens.service';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { UsuariosService } from './usuarios.service';

@Autenticado()
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get('perfil')
  perfil(@UsuarioActual() sesion: SesionUsuario) {
    return this.usuariosService.obtener(sesion.idUsuario);
  }

  @Patch('perfil')
  actualizar(
    @UsuarioActual() sesion: SesionUsuario,
    @Body() dto: ActualizarPerfilDto,
  ) {
    return this.usuariosService.actualizar(sesion.idUsuario, dto);
  }
}
