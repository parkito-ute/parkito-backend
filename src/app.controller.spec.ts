
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController - Parkito API', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('Endpoint principal', () => {
    it('debe devolver la informacion de Parkito API', () => {
      expect(appController.getHello()).toEqual({
        name: 'Parkito API',
        version: '1.0.0',
        status: 'online',
        message: 'Bienvenido a la API de Parkito',
      });
    });

    it('debe indicar que la API esta en linea', () => {
      expect(appController.getHello().status).toBe('online');
    });

    it('debe devolver el nombre correcto de la API', () => {
      expect(appController.getHello().name).toBe('Parkito API');
    });

    it('debe devolver la version inicial de la API', () => {
      expect(appController.getHello().version).toBe('1.0.0');
    });
  });
});
