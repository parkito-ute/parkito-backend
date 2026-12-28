import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { PeticionConSesion } from '../guards/autenticacion.guard';

// Entrega el id y el rol de quien hizo la peticion
export const UsuarioActual = createParamDecorator(
  (_dato: unknown, contexto: ExecutionContext) =>
    contexto.switchToHttp().getRequest<PeticionConSesion>().sesion,
);
