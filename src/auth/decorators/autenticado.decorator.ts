import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';
import { Rol } from '../../usuarios/entities/usuario.entity';
import { AutenticacionGuard, ROLES } from '../guards/autenticacion.guard';

// @Autenticado() pide sesion; @Autenticado(Rol.PROPIETARIO) pide tambien el rol
export const Autenticado = (...roles: Rol[]) =>
  applyDecorators(SetMetadata(ROLES, roles), UseGuards(AutenticacionGuard));
