import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { Usuario } from './entities/usuario.entity';

export type UsuarioPublico = Omit<Usuario, 'claveHash'>;

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarios: Repository<Usuario>,
  ) {}

  async crear(datos: Omit<Usuario, 'idUsuario'>): Promise<UsuarioPublico> {
    // Un correo repetido lo rechaza la base y el filtro responde 409
    const usuario = await this.usuarios.save(this.usuarios.create(datos));
    return this.sinClave(usuario);
  }

  // Unica consulta que incluye el hash; solo la usa el inicio de sesion
  buscarConClave(correo: string): Promise<Usuario | null> {
    return this.usuarios
      .createQueryBuilder('usuario')
      .addSelect('usuario.claveHash')
      .where('usuario.correo = :correo', { correo })
      .getOne();
  }

  async obtener(idUsuario: number): Promise<UsuarioPublico> {
    const usuario = await this.usuarios.findOneBy({ idUsuario });
    if (!usuario) {
      throw new NotFoundException('El usuario no existe');
    }
    return usuario;
  }

  async actualizar(
    idUsuario: number,
    dto: ActualizarPerfilDto,
  ): Promise<UsuarioPublico> {
    const usuario = await this.obtener(idUsuario);
    return this.sinClave(
      await this.usuarios.save(this.usuarios.merge(usuario as Usuario, dto)),
    );
  }

  sinClave(usuario: Usuario): UsuarioPublico {
    const { idUsuario, nombre, apellido, correo, telefono, rol } = usuario;
    return { idUsuario, nombre, apellido, correo, telefono, rol };
  }
}
