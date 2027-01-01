import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

export interface RespuestaError {
  statusCode: number;
  message: string | string[];
  path: string;
  timestamp: string;
}

// Codigos de PostgreSQL que corresponden a un conflicto con los datos
const VALOR_DUPLICADO = '23505';
const REFERENCIA_NO_VALIDA = '23503';
const NUMERO_FUERA_DE_RANGO = '22003';
const REGLA_DE_NEGOCIO = 'P0001'; // RAISE EXCEPTION en los triggers

// Da el mismo formato a todos los errores de la API
@Catch()
export class ErroresFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErroresFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const { statusCode, message } = this.interpretar(error);

    const respuesta: RespuestaError = {
      statusCode,
      message,
      path: http.getRequest<Request>().url,
      timestamp: new Date().toISOString(),
    };

    http.getResponse<Response>().status(statusCode).json(respuesta);
  }

  private interpretar(
    error: unknown,
  ): Pick<RespuestaError, 'statusCode' | 'message'> {
    if (error instanceof HttpException) {
      const cuerpo = error.getResponse();
      const message =
        typeof cuerpo === 'object' && 'message' in cuerpo
          ? (cuerpo.message as string | string[])
          : error.message;
      return { statusCode: error.getStatus(), message };
    }

    if (error instanceof QueryFailedError) {
      const { code, message } = error.driverError as Error & { code?: string };
      const statusCode = HttpStatus.CONFLICT;
      if (code === VALOR_DUPLICADO) {
        return { statusCode, message: 'Ya existe un registro con esos datos' };
      }
      if (code === REFERENCIA_NO_VALIDA) {
        return {
          statusCode,
          message: 'El registro esta relacionado con datos que no lo permiten',
        };
      }
      if (code === NUMERO_FUERA_DE_RANGO) {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          message: 'Un numero esta fuera del rango permitido',
        };
      }
      if (code === REGLA_DE_NEGOCIO) {
        return { statusCode, message };
      }
    }

    // El detalle va al log del servidor, nunca al cliente
    this.logger.error(error instanceof Error ? error.stack : String(error));
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Error interno del servidor',
    };
  }
}
