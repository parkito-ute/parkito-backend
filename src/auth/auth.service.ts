import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Rol } from '../usuarios/entities/usuario.entity';
import { UsuarioPublico, UsuariosService } from '../usuarios/usuarios.service';
import { ClavesService } from './claves.service';
import { LoginDto } from './dto/login.dto';
import { RegistroDto } from './dto/registro.dto';
import { TokensService } from './tokens.service';

export interface RespuestaSesion {
  accessToken: string;
  usuario: UsuarioPublico;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usuarios: UsuariosService,
    private readonly claves: ClavesService,
    private readonly tokens: TokensService,
  ) {}

  async registrar(dto: RegistroDto): Promise<RespuestaSesion> {
    const usuario = await this.usuarios.crear({
      nombre: dto.nombre,
      apellido: dto.apellido,
      correo: dto.correo,
      telefono: dto.telefono ?? null,
      claveHash: await this.claves.generarHash(dto.clave),
      rol: dto.rol ?? Rol.USUARIO,
    });
    return this.abrirSesion(usuario);
  }

  async iniciarSesion(dto: LoginDto): Promise<RespuestaSesion> {
    const usuario = await this.usuarios.buscarConClave(dto.correo);
    // Mismo mensaje en ambos casos para no revelar que correos existen
    if (
      !usuario ||
      !(await this.claves.verificar(dto.clave, usuario.claveHash))
    ) {
      throw new UnauthorizedException('Correo o clave incorrectos');
    }
    return this.abrirSesion(this.usuarios.sinClave(usuario));
  }

  private abrirSesion(usuario: UsuarioPublico): RespuestaSesion {
    return { accessToken: this.tokens.firmar(usuario), usuario };
  }
}
