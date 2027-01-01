import { ExecutionContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Rol } from '../../usuarios/entities/usuario.entity';
import { Autenticado } from '../decorators/autenticado.decorator';
import { TokensService } from '../tokens.service';
import { AutenticacionGuard } from './autenticacion.guard';

@Autenticado()
class Ejemplo {
  abierta() {}

  @Autenticado(Rol.PROPIETARIO)
  soloPropietario() {}
}

describe('AutenticacionGuard', () => {
  const tokens = new TokensService(
    new ConfigService({ JWT_SECRET: 's'.repeat(32) }),
  );
  const guard = new AutenticacionGuard(tokens, new Reflector());
  const entrar = (metodo: keyof Ejemplo, rol?: Rol) => {
    const authorization =
      rol && `Bearer ${tokens.firmar({ idUsuario: 1, rol })}`;
    return guard.canActivate({
      switchToHttp: () => ({
        getRequest: () => ({ headers: { authorization } }),
      }),
      getHandler: () =>
        Object.getOwnPropertyDescriptor(Ejemplo.prototype, metodo)
          ?.value as unknown,
      getClass: () => Ejemplo,
    } as unknown as ExecutionContext);
  };

  it('debe pedir sesion', () => {
    expect(() => entrar('abierta')).toThrow('Debes iniciar sesion');
  });

  it('debe admitir cualquier rol si la ruta no exige uno', () => {
    expect(entrar('abierta', Rol.USUARIO)).toBe(true);
  });

  it('debe reservar la ruta al rol indicado', () => {
    expect(entrar('soloPropietario', Rol.PROPIETARIO)).toBe(true);
    expect(() => entrar('soloPropietario', Rol.USUARIO)).toThrow('Tu rol');
  });
});
