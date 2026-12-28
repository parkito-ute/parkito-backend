import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('usuario_permiso')
export class UsuarioPermiso {
  @PrimaryColumn({ name: 'id_usuario' })
  idUsuario: number;

  @PrimaryColumn({ name: 'id_permiso' })
  idPermiso: number;

  @Column()
  concedido: boolean;

  @Column({ name: 'fecha_respuesta', type: 'timestamp' })
  fechaRespuesta: Date;
}
