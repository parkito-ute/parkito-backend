import { ClavesService } from './claves.service';

describe('ClavesService', () => {
  const claves = new ClavesService();

  it('debe aceptar la clave correcta y rechazar otra', async () => {
    const hash = await claves.generarHash('Clave-segura1');
    expect(hash).not.toContain('Clave-segura1');
    await expect(claves.verificar('Clave-segura1', hash)).resolves.toBe(true);
    await expect(claves.verificar('otra', hash)).resolves.toBe(false);
  });

  it('debe generar un hash distinto cada vez', async () => {
    expect(await claves.generarHash('igual')).not.toBe(
      await claves.generarHash('igual'),
    );
  });

  it('debe rechazar un hash guardado con formato incorrecto', async () => {
    await expect(claves.verificar('clave', 'dañado')).resolves.toBe(false);
  });
});
