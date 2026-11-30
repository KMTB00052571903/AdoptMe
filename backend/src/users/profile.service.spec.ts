import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Adoptante } from './entities/adopter.entity';
import { Fundacion } from './entities/foundation.entity';
import { Usuario } from './entities/user.entity';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;
  let usersRepository: Record<string, jest.Mock>;
  let adoptersRepository: Record<string, jest.Mock>;
  let foundationsRepository: Record<string, jest.Mock>;

  const adopterUser = {
    id: 'user-1',
    nombre: 'Ana',
    email: 'ana@adoptme.test',
    rol: 'adoptante',
    fotoUrl: null,
    adoptante: { id: 'adopter-1', telefono: '300' },
    fundacion: null,
  };
  const foundationUser = {
    id: 'user-2',
    nombre: 'Patitas',
    email: 'patitas@adoptme.test',
    rol: 'fundacion',
    fotoUrl: null,
    adoptante: null,
    fundacion: { id: 'foundation-1', nombrePublico: 'Patitas Felices' },
  };

  beforeEach(async () => {
    usersRepository = { findOne: jest.fn(), update: jest.fn() };
    adoptersRepository = { update: jest.fn() };
    foundationsRepository = { update: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        ProfileService,
        { provide: getRepositoryToken(Usuario), useValue: usersRepository },
        {
          provide: getRepositoryToken(Adoptante),
          useValue: adoptersRepository,
        },
        {
          provide: getRepositoryToken(Fundacion),
          useValue: foundationsRepository,
        },
      ],
    }).compile();
    service = moduleRef.get(ProfileService);
  });

  describe('findProfile', () => {
    it('returns the user with both profile relations', async () => {
      usersRepository.findOne.mockResolvedValue(adopterUser);

      await expect(service.findProfile('user-1')).resolves.toBe(adopterUser);
      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        relations: { adoptante: true, fundacion: true },
      });
    });

    it('throws 404 when the user does not exist', async () => {
      usersRepository.findOne.mockResolvedValue(null);
      await expect(service.findProfile('nobody')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('updateAdopter', () => {
    it('updates only the fields that arrive', async () => {
      usersRepository.findOne.mockResolvedValue(adopterUser);

      await service.updateAdopter('user-1', { telefono: '311' });

      expect(usersRepository.update).not.toHaveBeenCalled();
      expect(adoptersRepository.update).toHaveBeenCalledWith(
        { id: 'adopter-1' },
        { telefono: '311' },
      );
    });

    it('stores a hash, never the plain password', async () => {
      usersRepository.findOne.mockResolvedValue(adopterUser);

      await service.updateAdopter('user-1', {
        nombre: 'Ana María',
        password: 'NuevaClave1',
      });

      const [, changes] = usersRepository.update.mock.calls[0] as [
        unknown,
        Partial<Usuario>,
      ];
      expect(changes.nombre).toBe('Ana María');
      expect(changes.passwordHash).not.toBe('NuevaClave1');
      await expect(
        argon2.verify(changes.passwordHash ?? '', 'NuevaClave1'),
      ).resolves.toBe(true);
    });

    it('throws 404 when the user is not an adopter', async () => {
      usersRepository.findOne.mockResolvedValue(foundationUser);
      await expect(
        service.updateAdopter('user-2', { telefono: '311' }),
      ).rejects.toThrow(NotFoundException);
      expect(adoptersRepository.update).not.toHaveBeenCalled();
    });
  });

  describe('updateFoundation', () => {
    it('updates the public information and the photo', async () => {
      usersRepository.findOne.mockResolvedValue(foundationUser);

      await service.updateFoundation('user-2', {
        nombrePublico: 'Patitas',
        ciudad: 'Cali',
        fotoUrl: 'https://example.com/logo.png',
      });

      expect(usersRepository.update).toHaveBeenCalledWith(
        { id: 'user-2' },
        { fotoUrl: 'https://example.com/logo.png' },
      );
      expect(foundationsRepository.update).toHaveBeenCalledWith(
        { id: 'foundation-1' },
        { nombrePublico: 'Patitas', ciudad: 'Cali' },
      );
    });

    it('throws 404 when the user is not a foundation', async () => {
      usersRepository.findOne.mockResolvedValue(adopterUser);
      await expect(
        service.updateFoundation('user-1', { ciudad: 'Cali' }),
      ).rejects.toThrow(NotFoundException);
      expect(foundationsRepository.update).not.toHaveBeenCalled();
    });
  });
});
