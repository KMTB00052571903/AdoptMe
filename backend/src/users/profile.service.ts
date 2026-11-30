import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { UpdateAdopterProfileDto } from './dto/update-adopter-profile.dto';
import { UpdateFoundationProfileDto } from './dto/update-foundation-profile.dto';
import { Adoptante } from './entities/adopter.entity';
import { Fundacion } from './entities/foundation.entity';
import { Usuario } from './entities/user.entity';

// Profile of the logged-in user. The user id always comes from the token,
// so nobody can read or change someone else's profile.
@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usersRepository: Repository<Usuario>,
    @InjectRepository(Adoptante)
    private readonly adoptersRepository: Repository<Adoptante>,
    @InjectRepository(Fundacion)
    private readonly foundationsRepository: Repository<Fundacion>,
  ) {}

  async findProfile(userId: string): Promise<Usuario> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: { adoptante: true, fundacion: true },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async updateAdopter(
    userId: string,
    dto: UpdateAdopterProfileDto,
  ): Promise<Usuario> {
    const user = await this.findProfile(userId);
    if (!user.adoptante) {
      throw new NotFoundException('Perfil de adoptante no encontrado');
    }

    const userChanges: Partial<Usuario> = {};
    if (dto.nombre !== undefined) userChanges.nombre = dto.nombre;
    if (dto.fotoUrl !== undefined) userChanges.fotoUrl = dto.fotoUrl;
    if (dto.password !== undefined) {
      userChanges.passwordHash = await argon2.hash(dto.password);
    }
    if (Object.keys(userChanges).length > 0) {
      await this.usersRepository.update({ id: userId }, userChanges);
    }

    if (dto.telefono !== undefined) {
      await this.adoptersRepository.update(
        { id: user.adoptante.id },
        { telefono: dto.telefono },
      );
    }

    return this.findProfile(userId);
  }

  async updateFoundation(
    userId: string,
    dto: UpdateFoundationProfileDto,
  ): Promise<Usuario> {
    const user = await this.findProfile(userId);
    if (!user.fundacion) {
      throw new NotFoundException('Perfil de fundación no encontrado');
    }

    if (dto.fotoUrl !== undefined) {
      await this.usersRepository.update(
        { id: userId },
        { fotoUrl: dto.fotoUrl },
      );
    }

    const foundationChanges: Partial<Fundacion> = {};
    if (dto.nombrePublico !== undefined) {
      foundationChanges.nombrePublico = dto.nombrePublico;
    }
    if (dto.telefonoContacto !== undefined) {
      foundationChanges.telefonoContacto = dto.telefonoContacto;
    }
    if (dto.ciudad !== undefined) foundationChanges.ciudad = dto.ciudad;
    if (dto.descripcion !== undefined) {
      foundationChanges.descripcion = dto.descripcion;
    }
    if (Object.keys(foundationChanges).length > 0) {
      await this.foundationsRepository.update(
        { id: user.fundacion.id },
        foundationChanges,
      );
    }

    return this.findProfile(userId);
  }
}
