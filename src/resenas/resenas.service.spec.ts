import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { Resena } from '../database/schemas/resena.schema';
import { ResenasService } from './resenas.service';

describe('ResenasService', () => {
  let service: ResenasService;
  let mockModel: {
    new (doc: Record<string, unknown>): {
      save: jest.Mock;
    };
    find: jest.Mock;
    findById: jest.Mock;
    findByIdAndUpdate: jest.Mock;
    findByIdAndDelete: jest.Mock;
  };
  let saveMock: jest.Mock;

  beforeEach(async () => {
    saveMock = jest.fn();

    class MockResenaModel {
      constructor(private readonly doc: Record<string, unknown>) {}
      save = (): Promise<unknown> => saveMock(this.doc) as Promise<unknown>;
      static find = jest.fn();
      static findById = jest.fn();
      static findByIdAndUpdate = jest.fn();
      static findByIdAndDelete = jest.fn();
    }

    mockModel = MockResenaModel as unknown as typeof mockModel;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResenasService,
        {
          provide: getModelToken(Resena.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    service = module.get<ResenasService>(ResenasService);
  });

  it('crea una resena usando IDs numericos de PostgreSQL', async () => {
    const dto = {
      usuarioId: 10,
      parqueaderoId: 3,
      reservaId: 42,
      calificacion: 5,
      comentario: 'Excelente parqueadero',
    };
    saveMock.mockResolvedValue({ ...dto, _id: new Types.ObjectId() });

    const result = await service.create(dto);

    expect(saveMock).toHaveBeenCalledWith(dto);
    expect(result.usuarioId).toBe(10);
    expect(result.parqueaderoId).toBe(3);
    expect(result.reservaId).toBe(42);
  });

  it('lanza ConflictException si ya existe resena para la misma reserva', async () => {
    saveMock.mockRejectedValue({ code: 11000 });

    await expect(
      service.create({
        usuarioId: 10,
        parqueaderoId: 3,
        reservaId: 42,
        calificacion: 4,
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('filtra resenas por parqueaderoId, usuarioId y reservaId', async () => {
    const exec = jest.fn().mockResolvedValue([]);
    const sort = jest.fn().mockReturnValue({ exec });
    mockModel.find.mockReturnValue({ sort });

    await service.findAll({ parqueaderoId: 3, usuarioId: 10 });

    expect(mockModel.find).toHaveBeenCalledWith({
      parqueaderoId: 3,
      usuarioId: 10,
    });
    expect(sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  it('lanza BadRequestException si el ObjectId de MongoDB no es valido', async () => {
    await expect(service.findOne('id-invalido')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('lanza NotFoundException si la resena no existe', async () => {
    mockModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    await expect(
      service.findOne(new Types.ObjectId().toHexString()),
    ).rejects.toBeInstanceOf(NotFoundException);
  });
});
