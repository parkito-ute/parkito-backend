import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello() {
    return {
      name: 'Parkito API',
      version: '1.0.0',
      status: 'online',
      message: 'Bienvenido a la API de Parkito',
    };
  }
}
