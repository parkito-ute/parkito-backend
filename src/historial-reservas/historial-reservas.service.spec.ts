import { BadRequestException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { EstadoReserva } from '../database/enums/shared.enums';
import { HistorialReserva } from '../database/schemas/historial-reserva.schema';
import { HistorialReservasService } from './historial-reservas.service';

describe('HistorialReservasService', () => {
  let service: HistorialReservasService;
  let saveMock: jest.Mock;
  let findMock: jest.Mock;

  beforeEach(async () => {
    saveMock = jest.fn();
    findMock = jest.fn();

    class MockHistorialModel {
      constructor(private readonly doc: Record<string, unknown>) {}
      save = (): Promise<unknown> => saveMock(this.doc) as Promise<unknown>;
      static find = findMock;
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HistorialReservasService,
        {
          provide: getModelToken(HistorialReserva.name),
          useValue: MockHistorialModel,
        },
      ],
    }).compile();

    service = module.get<HistorialReservasService>(HistorialReservasService);
  });

  it('usa RESERVADA como estadoNuevo por defecto', async () => {
    const dto = { reservaId: 15, usuarioId: 7, parqueaderoId: 2 };
    saveMock.mockImplementation((doc: Record<string, unknown>) =>
      Promise.resolve(doc),
    );

    const result = await service.create(dto);

    expect(result.estadoNuevo).toBe(EstadoReserva.RESERVADA);
    expect(saveMock).toHaveBeenCalledWith({
      ...dto,
      estadoNuevo: EstadoReserva.RESERVADA,
    });
  });

  it('filtra el historial por reservaId y ordena por fecha descendente', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    const sort = jest.fn().mockReturnValue({ exec });
    findMock.mockReturnValue({ sort });

    await service.findByReserva(15);

    expect(findMock).toHaveBeenCalledWith({ reservaId: 15 });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  it('rechaza reservaId no positivo', async () => {
    await expect(service.findByReserva(0)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.findByReserva(-3)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
