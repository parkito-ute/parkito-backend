import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { ErroresFilter } from './errores.filter';

describe('ErroresFilter', () => {
  const json = jest.fn();
  const status = jest.fn(() => ({ json }));
  const host = {
    switchToHttp: () => ({
      getRequest: () => ({ url: '/api/prueba' }),
      getResponse: () => ({ status }),
    }),
  } as unknown as ArgumentsHost;

  const errorSql = (code: string, mensaje: string) =>
    new QueryFailedError(
      'SELECT 1',
      [],
      Object.assign(new Error(mensaje), { code }),
    );

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  it('debe conservar el estado y mensaje de un error HTTP', () => {
    new ErroresFilter().catch(new NotFoundException('No encontrado'), host);
    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: 'No encontrado',
        path: '/api/prueba',
      }),
    );
  });

  it.each([
    ['23505', 'Ya existe un registro con esos datos'],
    ['23503', 'El registro esta relacionado con datos que no lo permiten'],
    ['P0001', 'mensaje del trigger'],
  ])('debe responder 409 ante el error SQL %s', (codigo, esperado) => {
    new ErroresFilter().catch(errorSql(codigo, 'mensaje del trigger'), host);
    expect(status).toHaveBeenCalledWith(409);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ message: esperado }),
    );
  });

  it.each([new Error('dato interno'), errorSql('42P01', 'dato interno')])(
    'debe ocultar el detalle de un error inesperado',
    (error) => {
      new ErroresFilter().catch(error, host);
      expect(status).toHaveBeenCalledWith(500);
      expect(json).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Error interno del servidor' }),
      );
    },
  );
});
