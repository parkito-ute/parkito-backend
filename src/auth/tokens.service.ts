import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Rol } from '../usuarios/entities/usuario.entity';

export interface SesionUsuario {
  idUsuario: number;
  rol: Rol;
}

interface ContenidoToken {
  sub: number;
  rol: Rol;
  iat: number;
  exp: number;
}

export const DURACION_SEGUNDOS = 8 * 60 * 60;

const codificar = (valor: object) =>
  Buffer.from(JSON.stringify(valor)).toString('base64url');

// El algoritmo es fijo: nunca se acepta el que indique el token recibido
const ENCABEZADO = codificar({ alg: 'HS256', typ: 'JWT' });

// Crea y verifica tokens JWT (HS256)
@Injectable()
export class TokensService {
  private readonly secreto: string;

  constructor(config: ConfigService) {
    this.secreto = config.getOrThrow<string>('JWT_SECRET');
  }

  firmar(sesion: SesionUsuario): string {
    const iat = Math.floor(Date.now() / 1000);
    const contenido: ContenidoToken = {
      sub: sesion.idUsuario,
      rol: sesion.rol,
      iat,
      exp: iat + DURACION_SEGUNDOS,
    };
    const datos = `${ENCABEZADO}.${codificar(contenido)}`;
    return `${datos}.${this.calcularFirma(datos).toString('base64url')}`;
  }

  verificar(token: string): SesionUsuario {
    const [encabezado, contenido, firma, ...resto] = token.split('.');
    if (encabezado !== ENCABEZADO || !contenido || !firma || resto.length) {
      throw this.noValido();
    }

    const recibida = Buffer.from(firma, 'base64url');
    const esperada = this.calcularFirma(`${encabezado}.${contenido}`);
    if (
      recibida.length !== esperada.length ||
      !timingSafeEqual(recibida, esperada)
    ) {
      throw this.noValido();
    }

    // Con la firma correcta, el contenido lo genero esta API
    const { sub, rol, exp } = JSON.parse(
      Buffer.from(contenido, 'base64url').toString(),
    ) as ContenidoToken;
    if (exp <= Date.now() / 1000) {
      throw this.noValido();
    }
    return { idUsuario: sub, rol };
  }

  private calcularFirma(datos: string): Buffer {
    return createHmac('sha256', this.secreto).update(datos).digest();
  }

  private noValido() {
    return new UnauthorizedException('Sesion no valida o vencida');
  }
}
