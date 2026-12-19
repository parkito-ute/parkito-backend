
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Parkito API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api debe responder con estado 200', async () => {
    await request(app.getHttpServer())
      .get('/api')
      .expect(200);
  });

  it('GET /api debe devolver la informacion de Parkito', async () => {
    await request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect({
        name: 'Parkito API',
        version: '1.0.0',
        status: 'online',
        message: 'Bienvenido a la API de Parkito',
      });
  });

  it('GET / debe responder con estado 404', async () => {
    await request(app.getHttpServer())
      .get('/')
      .expect(404);
  });

  it('Una ruta inexistente debe responder con estado 404', async () => {
    await request(app.getHttpServer())
      .get('/api/inexistente')
      .expect(404);
  });
});
