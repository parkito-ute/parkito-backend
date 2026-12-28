import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Permiso } from './entities/permiso.entity';
import { UsuarioPermiso } from './entities/usuario-permiso.entity';

export interface EstadoPermiso {
  idPermiso: number;
  nombre: string;
  // null: el usuario todavia no ha respondido
  concedido: boolean | null;
}

@Injectable()
export class PermisosService {
  constructor(
    @InjectRepository(Permiso)
    private readonly permisos: Repository<Permiso>,
    @InjectRepository(UsuarioPermiso)
    private readonly respuestas: Repository<UsuarioPermiso>,
  ) {}

  async listar(idUsuario: number): Promise<EstadoPermiso[]> {
    const [permisos, respuestas] = await Promise.all([
      this.permisos.find({ order: { idPermiso: 'ASC' } }),
      this.respuestas.findBy({ idUsuario }),
    ]);
    return permisos.map(({ idPermiso, nombre }) => ({
      idPermiso,
      nombre,
      concedido:
        respuestas.find((r) => r.idPermiso === idPermiso)?.concedido ?? null,
    }));
  }

  async responder(
    idUsuario: number,
    idPermiso: number,
    concedido: boolean,
  ): Promise<EstadoPermiso> {
    const permiso = await this.permisos.findOneBy({ idPermiso });
    if (!permiso) {
      throw new NotFoundException('El permiso no existe');
    }
    // Crea la respuesta o reemplaza la anterior
    await this.respuestas.upsert(
      {
        idUsuario,
        idPermiso,
        concedido,
        fechaRespuesta: () => 'CURRENT_TIMESTAMP',
      },
      ['idUsuario', 'idPermiso'],
    );
    return { idPermiso, nombre: permiso.nombre, concedido };
  }
}
