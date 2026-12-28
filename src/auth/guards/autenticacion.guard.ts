import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { Rol } from '../../usuarios/entities/usuario.entity';
import { SesionUsuario, TokensService } from '../tokens.service';

export const ROLES = 'roles';
export type PeticionConSesion = Request & { sesion?: SesionUsuario };

// Exige un token valido y, si la ruta lo pide, un rol
@Injectable()
export class AutenticacionGuard implements CanActivate {
  constructor(
    private readonly tokens: TokensService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(contexto: ExecutionContext): boolean {
    const peticion = contexto.switchToHttp().getRequest<PeticionConSesion>();
    const [tipo, token] = peticion.headers.authorization?.split(' ') ?? [];
    if (tipo?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Debes iniciar sesion');
    }
    const sesion = this.tokens.verificar(token);
    peticion.sesion = sesion;

    const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);
    if (roles.length > 0 && !roles.includes(sesion.rol)) {
      throw new ForbiddenException('Tu rol no permite esta accion');
    }
    return true;
  }
}
