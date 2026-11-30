import { describe, jest, beforeEach, it, expect } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { SolicitudesService } from './adoption-requests.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SolicitudAdopcion } from './entities/adoption-request.entity';
import { AprobadoService } from './rules/request-approval.service';
import { RechazadoService } from './rules/request-rejection.service';
import { EstadoSolicitud } from '../common/enums/adoption-request-status.enum';
import { Adoptante } from '../users/entities/adopter.entity';
import { AnimalsService } from '../animals/animals.service';
import { AnimalStatus } from '../common/enums/animal-status.enum';
import { SeguimientoService } from '../tracking/tracking.service';
import { ConflictException, ForbiddenException } from '@nestjs/common';
import type { UsuarioAutenticado } from '../auth/authenticated-user.interface';
import { DataSource, Not } from 'typeorm';

describe('SolicitudesServiceTest', () => {
  let service: SolicitudesService;

  const repositoryMock = {
    create: jest.fn(),
    findOne: jest.fn<(options: any) => Promise<SolicitudAdopcion | null>>(),
    find: jest.fn<(options: any) => Promise<SolicitudAdopcion[]>>(),
    save: jest.fn(),
  };

  const adoptanteRepositoryMock = {
    findOneBy: jest.fn<(where: any) => Promise<{ id: string } | null>>(),
  };

  const aprobadoServiceMock = {
    ensureNotTaken: jest.fn(),
  };

  const rechazadoServiceMock = {
    ensureHasMotive: jest.fn(),
  };

  const animalsServiceMock = {
    updateStatusFromRequest: jest.fn<(...args: unknown[]) => Promise<void>>(),
  };

  const seguimientoServiceMock = {
    crearCheckpointsDeAprobacion:
      jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };

  // EntityManager falso de la transacción.
  const managerMock = {
    update: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  };

  // Ejecuta el callback con el manager falso, como haría dataSource.transaction.
  // Si el callback lanza, la promesa se rechaza (en TypeORM eso hace ROLLBACK;
  // aquí solo se comprueba que el error sale de la transacción).
  const dataSourceMock = {
    transaction: jest.fn(
      (trabajo: (manager: typeof managerMock) => Promise<unknown>) =>
        trabajo(managerMock),
    ),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        SolicitudesService,
        {
          provide: getRepositoryToken(SolicitudAdopcion),
          useValue: repositoryMock,
        },
        {
          provide: AprobadoService,
          useValue: aprobadoServiceMock,
        },
        {
          provide: RechazadoService,
          useValue: rechazadoServiceMock,
        },
        {
          provide: getRepositoryToken(Adoptante),
          useValue: adoptanteRepositoryMock,
        },
        { provide: AnimalsService, useValue: animalsServiceMock },
        { provide: SeguimientoService, useValue: seguimientoServiceMock },
        { provide: DataSource, useValue: dataSourceMock },
      ],
    }).compile();

    service = moduleRef.get(SolicitudesService);
  });

  it('returns a request when the id exists', async () => {
    const requestMock = {
      id: '99',
      animalId: '123',
      adoptanteId: '7AB',
      motivacion: 'Quiero una mascota.',
      condicionesHogar: 'Apartamento en primer piso.',
      estado: EstadoSolicitud.PENDIENTE,
    } as SolicitudAdopcion;

    repositoryMock.findOne.mockResolvedValue(requestMock);

    const result = await service.findOne('99');

    expect(result).toEqual(requestMock);
    expect(repositoryMock.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: '99' } }),
    );
  });

  describe('aprove', () => {
    const pendiente = {
      id: 's-1',
      animalId: 'a-1',
      animal: { fundacionId: 'f-1' },
      estado: EstadoSolicitud.PENDIENTE,
    } as SolicitudAdopcion;

    it('approves in one transaction: animal adopted, others closed, fechaResolucion and checkpoints', async () => {
      // Arrange: primera lectura (antes de aprobar) y lectura final.
      const aprobada = {
        ...pendiente,
        estado: EstadoSolicitud.APROBADA,
      } as SolicitudAdopcion;
      repositoryMock.findOne
        .mockResolvedValueOnce(pendiente)
        .mockResolvedValueOnce(aprobada);

      // Act
      const result = await service.aprove('s-1', 'f-1');

      // Assert
      expect(aprobadoServiceMock.ensureNotTaken).toHaveBeenCalledWith(
        pendiente,
      );
      expect(dataSourceMock.transaction).toHaveBeenCalledTimes(1);
      expect(animalsServiceMock.updateStatusFromRequest).toHaveBeenCalledWith(
        'a-1',
        AnimalStatus.ADOPTED,
        managerMock,
      );
      expect(managerMock.update).toHaveBeenNthCalledWith(
        1,
        SolicitudAdopcion,
        { id: Not('s-1'), animalId: 'a-1' },
        { estado: EstadoSolicitud.CERRADA_POR_OTRA_ADOPCION },
      );
      expect(managerMock.update).toHaveBeenNthCalledWith(
        2,
        SolicitudAdopcion,
        's-1',
        {
          estado: EstadoSolicitud.APROBADA,
          fechaResolucion: expect.any(Function),
        },
      );
      const cambios = managerMock.update.mock.calls[1][2] as {
        fechaResolucion: () => string;
      };
      expect(cambios.fechaResolucion()).toBe('CURRENT_TIMESTAMP');
      expect(
        seguimientoServiceMock.crearCheckpointsDeAprobacion,
      ).toHaveBeenCalledWith(managerMock, 's-1');
      // Los checkpoints se crean después de marcar la solicitud como aprobada.
      expect(managerMock.update.mock.invocationCallOrder[1]).toBeLessThan(
        seguimientoServiceMock.crearCheckpointsDeAprobacion.mock
          .invocationCallOrder[0],
      );
      expect(result).toEqual(aprobada);
    });

    it('does not open the transaction when the request is already approved (409)', async () => {
      repositoryMock.findOne.mockResolvedValueOnce(pendiente);
      aprobadoServiceMock.ensureNotTaken.mockImplementationOnce(() => {
        throw new ConflictException('Animal ya aprobado');
      });

      await expect(service.aprove('s-1', 'f-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });

    it('stops before writing when the animal cannot be adopted (409)', async () => {
      repositoryMock.findOne.mockResolvedValueOnce(pendiente);
      animalsServiceMock.updateStatusFromRequest.mockRejectedValueOnce(
        new ConflictException('El animal no está recibiendo solicitudes'),
      );

      await expect(service.aprove('s-1', 'f-1')).rejects.toBeInstanceOf(
        ConflictException,
      );
      expect(managerMock.update).not.toHaveBeenCalled();
      expect(
        seguimientoServiceMock.crearCheckpointsDeAprobacion,
      ).not.toHaveBeenCalled();
    });

    it('propagates a checkpoint failure out of the transaction', async () => {
      // Con mocks solo se comprueba que el error sale del callback de la
      // transacción (lo que en TypeORM provoca el ROLLBACK), no el rollback real.
      repositoryMock.findOne.mockResolvedValueOnce(pendiente);
      const fallo = new ConflictException('Sin fecha de resolución');
      seguimientoServiceMock.crearCheckpointsDeAprobacion.mockRejectedValueOnce(
        fallo,
      );

      await expect(service.aprove('s-1', 'f-1')).rejects.toBe(fallo);
      expect(dataSourceMock.transaction).toHaveBeenCalledTimes(1);
      // No se hace la lectura final: solo la del inicio.
      expect(repositoryMock.findOne).toHaveBeenCalledTimes(1);
    });

    it('rejects a foundation that does not own the animal (403)', async () => {
      repositoryMock.findOne.mockResolvedValueOnce(pendiente);

      await expect(service.aprove('s-1', 'f-2')).rejects.toBeInstanceOf(
        ForbiddenException,
      );
      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });
  });

  describe('permissions', () => {
    it('lists only the adopter own requests', async () => {
      repositoryMock.find.mockResolvedValueOnce([]);
      await service.findAll({ adoptanteId: 'ad-1' } as UsuarioAutenticado);
      expect(repositoryMock.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { adoptanteId: 'ad-1' } }),
      );
    });

    it('lists only the requests for the foundation animals', async () => {
      repositoryMock.find.mockResolvedValueOnce([]);
      await service.findAll({ fundacionId: 'f-1' } as UsuarioAutenticado);
      expect(repositoryMock.find).toHaveBeenCalledWith(
        expect.objectContaining({ where: { animal: { fundacionId: 'f-1' } } }),
      );
    });

    it('creates the request for the adopter of the token, not the body', async () => {
      adoptanteRepositoryMock.findOneBy.mockResolvedValueOnce({ id: 'ad-1' });
      repositoryMock.findOne.mockResolvedValueOnce(null);
      // The transaction itself is covered elsewhere; here it only returns.
      dataSourceMock.transaction.mockImplementationOnce(() =>
        Promise.resolve({ id: 's-new' }),
      );

      await service.create(
        { animalId: 'a-1', motivacion: 'm', condicionesHogar: 'c' },
        'ad-1',
      );

      expect(adoptanteRepositoryMock.findOneBy).toHaveBeenCalledWith({
        id: 'ad-1',
      });
    });

    it('rejects a second pending request for the same animal (409)', async () => {
      adoptanteRepositoryMock.findOneBy.mockResolvedValueOnce({ id: 'ad-1' });
      repositoryMock.findOne.mockResolvedValueOnce({
        id: 's-9',
      } as SolicitudAdopcion);

      await expect(
        service.create(
          { animalId: 'a-1', motivacion: 'm', condicionesHogar: 'c' },
          'ad-1',
        ),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(dataSourceMock.transaction).not.toHaveBeenCalled();
    });

    it('does not show a request to another adopter (403)', async () => {
      repositoryMock.findOne.mockResolvedValueOnce({
        id: 's-1',
        adoptanteId: 'ad-1',
        animal: { fundacionId: 'f-1' },
      } as SolicitudAdopcion);

      await expect(
        service.findOneForUser('s-1', {
          adoptanteId: 'ad-2',
        } as UsuarioAutenticado),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
