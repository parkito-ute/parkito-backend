import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify<string, Buffer, number, Buffer>(scrypt);
const LARGO_HASH = 64;

// Guarda las claves como sal:hash. El hash no se puede revertir
@Injectable()
export class ClavesService {
  async generarHash(clave: string): Promise<string> {
    const sal = randomBytes(16);
    const hash = await derivar(clave, sal, LARGO_HASH);
    return `${sal.toString('hex')}:${hash.toString('hex')}`;
  }

  async verificar(clave: string, guardado: string): Promise<boolean> {
    const [sal, hash] = guardado.split(':').map((v) => Buffer.from(v, 'hex'));
    if (hash?.length !== LARGO_HASH) {
      return false;
    }
    return timingSafeEqual(await derivar(clave, sal, LARGO_HASH), hash);
  }
}
