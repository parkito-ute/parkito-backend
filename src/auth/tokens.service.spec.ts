import { ConfigService } from '@nestjs/config';
import { createHmac } from 'node:crypto';
import { Rol } from '../usuarios/entities/usuario.entity';
import { DURACION_SEGUNDOS, TokensService } from './tokens.service';

describe('TokensService', () => {
  const secreto = 's'.repeat(32);
  const crear = (valor: string) =>
    new TokensService(new ConfigService({ JWT_SECRET: valor }));
  const tokens = crear(secreto);
  const sesion = { idUsuario: 7, rol: Rol.PROPIETARIO };
  const base64 = (valor: object) =>
    Buffer.from(JSON.stringify(valor)).toString('base64url');

  afterEach(() => jest.useRealTimers());

  it('debe recuperar la sesion de un token propio', () => {
    expect(tokens.verificar(tokens.firmar(sesion))).toEqual(sesion);
  });

  // Encabezado y firma tal como los define HS256
  it('debe firmar igual que el estandar JWT', () => {
    const [encabezado, contenido, firma] = tokens.firmar(sesion).split('.');
    expect(encabezado).toBe('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    expect(firma).toBe(
      createHmac('sha256', secreto)
        .update(`${encabezado}.${contenido}`)
        .digest('base64url'),
    );
  });

  it('debe rechazar un token vencido', () => {
    jest.useFakeTimers();
    const token = tokens.firmar(sesion);
    jest.advanceTimersByTime(DURACION_SEGUNDOS * 1000 + 1000);
    expect(() => tokens.verificar(token)).toThrow('Sesion no valida');
  });

  it('debe rechazar un rol alterado, otra firma y el algoritmo none', () => {
    const [encabezado, , firma] = tokens.firmar(sesion).split('.');
    const falso = base64({ sub: 1, rol: 'PROPIETARIO', exp: 9999999999 });
    const none = base64({ alg: 'none', typ: 'JWT' });
    for (const token of [
      `${encabezado}.${falso}.${firma}`,
      `${none}.${falso}.`,
      `${none}.${falso}.${firma}`,
      crear('o'.repeat(32)).firmar(sesion),
      '',
      'a.b.c',
    ]) {
      expect(() => tokens.verificar(token)).toThrow('Sesion no valida');
    }
  });
});
