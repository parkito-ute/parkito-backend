import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { RegistroActividad } from '../database/schemas/registro-actividad.schema';
import { RegistrosActividadService } from './registros-actividad.service';

describe('RegistrosActividadService', () => {
  let service: RegistrosActividadService;
  let saveMock: jest.Mock;
  let findMock: jest.Mock;

  beforeEach(async () => {
    saveMock = jest.fn();
    findMock = jest.fn();

    class MockRegistroModel {
      constructor(private readonly doc: Record<string, unknown>) {}
      save = (): Promise<unknown> => saveMock(this.doc) as Promise<unknown>;
      static find = findMock;
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegistrosActividadService,
        {
          provide: getModelToken(RegistroActividad.name),
          useValue: MockRegistroModel,
        },
      ],
    }).compile();

    service = module.get<RegistrosActividadService>(RegistrosActividadService);
  });

  it('registra actividad con referencias numericas de PostgreSQL', async () => {
    const dto = {
      usuarioId: 5,
      accion: 'CREAR_RESERVA',
      entidad: 'reservas',
      entidadId: 99,
      detalle: 'Reserva creada desde la API',
      metadatos: { tipoVehiculo: 'BICICLETA' },
    };
    saveMock.mockResolvedValue(dto);

    const result = await service.create(dto);

    expect(saveMock).toHaveBeenCalledWith(dto);
    expect(result.entidadId).toBe(99);
  });

  it('filtra registros por entidad y entidadId', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    const sort = jest.fn().mockReturnValue({ exec });
    findMock.mockReturnValue({ sort });

    await service.findAll({ entidad: 'parqueaderos', entidadId: 4 });

    expect(findMock).toHaveBeenCalledWith({
      entidad: 'parqueaderos',
      entidadId: 4,
    });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });
});
