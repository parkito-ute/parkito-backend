import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomInt, randomUUID } from 'node:crypto';
import type { App } from 'supertest/types';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';
import { configurarApp } from './../src/app.setup';

interface Sesion {
  accessToken: string;
  usuario: { idUsuario: number; rol: string };
}

describe('Registro, sesion, vehiculos y permisos (e2e)', () => {
  let app: INestApplication<App>;
  const creados: number[] = [];
  const clave = 'Clave-segura1';
  const correoNuevo = () => `${randomUUID()}@prueba.test`;
  const placaNueva = () => `ZZZ${randomInt(1000, 10000)}`;

  const registrar = async (extra: object = {}) => {
    const respuesta = await request(app.getHttpServer())
      .post('/api/auth/registro')
      .send({
        nombre: 'Ana',
        apellido: 'Prueba',
        correo: correoNuevo(),
        clave,
        ...extra,
      });
    const sesion = respuesta.body as Sesion;
    if (respuesta.status === 201) creados.push(sesion.usuario.idUsuario);
    return { respuesta, sesion };
  };

  const pedir = (
    metodo: 'get' | 'post' | 'patch' | 'put' | 'delete',
    ruta: string,
    sesion: Sesion,
  ) =>
    request(app.getHttpServer())
      [metodo](`/api/${ruta}`)
      .set('Authorization', `Bearer ${sesion.accessToken}`);

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = modulo.createNestApplication();
    configurarApp(app);
    await app.init();
  });

  // Borra solo lo que crearon estas pruebas
  afterAll(async () => {
    const base = app.get(DataSource);
    await base.query('DELETE FROM vehiculo WHERE id_usuario = ANY($1)', [
      creados,
    ]);
    await base.query('DELETE FROM usuario WHERE id_usuario = ANY($1)', [
      creados,
    ]);
    await app.close();
  });

  it('registra, no expone la clave e inicia sesion sin importar mayusculas', async () => {
    const correo = correoNuevo();
    const { respuesta, sesion } = await registrar({ correo });
    expect(respuesta.status).toBe(201);
    expect(sesion.usuario.rol).toBe('USUARIO');
    expect(respuesta.text).not.toMatch(/clave/i);

    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ correo: correo.toUpperCase(), clave })
      .expect(200);
    expect(login.text).not.toMatch(/clave/i);
    await pedir('get', 'usuarios/perfil', login.body as Sesion).expect(200);
  });

  it('registra propietarios y rechaza otros roles', async () => {
    const { sesion } = await registrar({ rol: 'PROPIETARIO' });
    expect(sesion.usuario.rol).toBe('PROPIETARIO');
    expect((await registrar({ rol: 'ADMIN' })).respuesta.status).toBe(400);
  });

  it('rechaza datos no validos y correos repetidos', async () => {
    const correo = correoNuevo();
    await registrar({ correo });
    expect((await registrar({ correo })).respuesta.status).toBe(409);
    for (const extra of [
      { clave: 'corta' },
      { correo: 'x' },
      { nombre: '  ' },
      { nombre: null },
    ]) {
      expect((await registrar(extra)).respuesta.status).toBe(400);
    }
  });

  it('responde igual si falla el correo o la clave', async () => {
    const correo = correoNuevo();
    await registrar({ correo });
    for (const datos of [
      { correo, clave: 'incorrecta' },
      { correo: correoNuevo(), clave },
    ]) {
      const respuesta = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send(datos)
        .expect(401);
      expect(respuesta.body).toMatchObject({
        message: 'Correo o clave incorrectos',
      });
    }
  });

  it.each(['usuarios/perfil', 'vehiculos', 'vehiculos/tipos', 'permisos'])(
    'pide sesion en %s',
    async (ruta) => {
      await request(app.getHttpServer()).get(`/api/${ruta}`).expect(401);
    },
  );

  it('actualiza el perfil sin permitir cambiar el rol', async () => {
    const { sesion } = await registrar({ telefono: '0991234567' });
    const respuesta = await pedir('patch', 'usuarios/perfil', sesion)
      .send({ nombre: 'Eva', telefono: null })
      .expect(200);
    expect(respuesta.body).toMatchObject({ nombre: 'Eva', telefono: null });
    for (const datos of [{ rol: 'PROPIETARIO' }, { nombre: null }]) {
      await pedir('patch', 'usuarios/perfil', sesion).send(datos).expect(400);
    }
  });

  it('gestiona los vehiculos propios y protege los ajenos', async () => {
    const { sesion: ana } = await registrar();
    const { sesion: luis } = await registrar();
    const placa = placaNueva();
    const datos = {
      idTipoVehiculo: 1,
      placa: `${placa.slice(0, 3).toLowerCase()}-${placa.slice(3)}`,
    };
    const respuesta = await pedir('post', 'vehiculos', ana)
      .send(datos)
      .expect(201);
    expect(respuesta.body).toMatchObject({
      placa,
      idUsuario: ana.usuario.idUsuario,
    });
    const ruta = `vehiculos/${(respuesta.body as { idVehiculo: number }).idVehiculo}`;

    await pedir('post', 'vehiculos', luis).send(datos).expect(409);
    await pedir('post', 'vehiculos', ana)
      .send({ idTipoVehiculo: 9999, placa: placaNueva() })
      .expect(400);
    await pedir('get', ruta, luis).expect(404);
    await pedir('patch', ruta, luis).send({ color: 'Rojo' }).expect(404);
    await pedir('delete', ruta, luis).expect(404);
    await pedir('get', 'vehiculos/99999999999', ana).expect(400);

    const cambio = await pedir('patch', ruta, ana).send({ color: 'Rojo' });
    expect(cambio.body).toMatchObject({ color: 'Rojo', placa });
    await pedir('delete', ruta, ana).expect(204);
    expect((await pedir('get', 'vehiculos', ana)).body).toEqual([]);
  });

  it('guarda y reemplaza la respuesta a un permiso', async () => {
    const { sesion } = await registrar();
    const inicial = await pedir('get', 'permisos', sesion).expect(200);
    const [permiso] = inicial.body as {
      idPermiso: number;
      concedido: boolean | null;
    }[];
    expect(permiso.concedido).toBeNull();

    for (const concedido of [true, false]) {
      await pedir('put', `permisos/${permiso.idPermiso}`, sesion)
        .send({ concedido })
        .expect(200);
      const respuesta = await pedir('get', 'permisos', sesion);
      expect(respuesta.body).toContainEqual({ ...permiso, concedido });
    }
    await pedir('put', 'permisos/9999', sesion)
      .send({ concedido: true })
      .expect(404);
  });
});
