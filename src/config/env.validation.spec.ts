import { validarEntorno } from './env.validation';

describe('validarEntorno', () => {
  const minimo = {
    DB_USER: 'usuario',
    DB_PASSWORD: 'clave',
    JWT_SECRET: 'x'.repeat(32),
  };

  it('debe aplicar los valores por defecto', () => {
    expect(validarEntorno(minimo)).toMatchObject({
      PORT: 3000,
      DB_HOST: 'localhost',
      DB_PORT: 5432,
      DB_NAME: 'parkito',
    });
  });

  it('debe convertir los puertos a numero', () => {
    expect(validarEntorno({ ...minimo, DB_PORT: '5433' }).DB_PORT).toBe(5433);
  });

  it('debe indicar las variables que faltan', () => {
    expect(() => validarEntorno({})).toThrow(
      'DB_USER, DB_PASSWORD, JWT_SECRET',
    );
  });

  it('debe rechazar un secreto corto', () => {
    expect(() => validarEntorno({ ...minimo, JWT_SECRET: 'corto' })).toThrow(
      'JWT_SECRET',
    );
  });

  it('debe rechazar un puerto no valido', () => {
    expect(() => validarEntorno({ ...minimo, PORT: 'abc' })).toThrow('PORT');
  });
});
