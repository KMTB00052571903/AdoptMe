import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Not } from 'typeorm';
import { SolicitudAdopcion } from './entities/adoption-request.entity';
import { CreateSolicitudDto } from './dto/create-adoption-request.dto';
import { EstadoSolicitud } from '../common/enums/adoption-request-status.enum';
import { AprobadoService } from './rules/request-approval.service';
import { RechazadoService } from './rules/request-rejection.service';
import { Adoptante } from '../users/entities/adopter.entity';
import { AnimalsService } from '../animals/animals.service';
import { AnimalStatus } from '../common/enums/animal-status.enum';
import { SeguimientoService } from '../tracking/tracking.service';
import type { UsuarioAutenticado } from '../auth/authenticated-user.interface';

@Injectable()
export class SolicitudesService {
  constructor(
    @InjectRepository(SolicitudAdopcion)
    private readonly solicitudRepository: Repository<SolicitudAdopcion>,

    @InjectRepository(Adoptante)
    private readonly adoptanteRepository: Repository<Adoptante>,

    private readonly animalsService: AnimalsService,
    private readonly dataSource: DataSource,
    private readonly aprobadoService: AprobadoService,
    private readonly rechazadoService: RechazadoService,
    private readonly seguimientoService: SeguimientoService,
  ) {}

  // The adopter always comes from the token, never from the body,
  // so nobody can create a request on behalf of someone else.
  async create(
    createSolicitudDto: CreateSolicitudDto,
    adoptanteId: string | undefined,
  ): Promise<SolicitudAdopcion> {
    const adoptante = adoptanteId
      ? await this.adoptanteRepository.findOneBy({ id: adoptanteId })
      : null;

    if (!adoptante) {
      throw new ForbiddenException(
        'Solo un adoptante puede enviar solicitudes',
      );
    }

    // One pending request per adopter and animal (also checked in the UI).
    const pending = await this.solicitudRepository.findOne({
      where: {
        adoptanteId: adoptante.id,
        animalId: createSolicitudDto.animalId,
        estado: EstadoSolicitud.PENDIENTE,
      },
    });
    if (pending) {
      throw new ConflictException(
        'Ya tienes una solicitud pendiente para este animal',
      );
    }

    const request = this.solicitudRepository.create({
      animalId: createSolicitudDto.animalId,
      adoptante,
      motivacion: createSolicitudDto.motivacion,
      condicionesHogar: createSolicitudDto.condicionesHogar,
      estado: EstadoSolicitud.PENDIENTE,
    });

    return this.dataSource.transaction(async (manager) => {
      await this.animalsService.updateStatusFromRequest(
        createSolicitudDto.animalId,
        AnimalStatus.IN_PROCESS,
        manager,
      );
      return manager.save(manager.create(SolicitudAdopcion, { ...request }));
    });
  }

  // Each user only sees their own requests: an adopter, the ones they sent;
  // a foundation, the ones for its animals.
  async findAll(user: UsuarioAutenticado): Promise<SolicitudAdopcion[]> {
    const where = user.adoptanteId
      ? { adoptanteId: user.adoptanteId }
      : user.fundacionId
        ? { animal: { fundacionId: user.fundacionId } }
        : null;
    if (!where) return [];

    return this.solicitudRepository.find({
      where,
      relations: {
        adoptante: true,
        animal: true,
      },
    });
  }

  // Detail: only the adopter who sent it or the foundation of the animal.
  async findOneForUser(
    id: string,
    user: UsuarioAutenticado,
  ): Promise<SolicitudAdopcion> {
    const request = await this.findOne(id);
    const isOwnerAdopter =
      !!user.adoptanteId && request.adoptanteId === user.adoptanteId;
    const isOwnerFoundation =
      !!user.fundacionId && request.animal?.fundacionId === user.fundacionId;
    if (!isOwnerAdopter && !isOwnerFoundation) {
      throw new ForbiddenException('No puedes ver esta solicitud');
    }
    return request;
  }

  // Approve and reject: only the foundation that owns the animal.
  private assertFoundationOwns(
    request: SolicitudAdopcion,
    fundacionId: string | undefined,
  ): void {
    if (!fundacionId || request.animal?.fundacionId !== fundacionId) {
      throw new ForbiddenException(
        'Esta solicitud es de un animal de otra fundación',
      );
    }
  }

  async findOne(id: string): Promise<SolicitudAdopcion> {
    const request = await this.solicitudRepository.findOne({
      where: { id },
      relations: {
        adoptante: true,
        animal: true,
      },
    });

    if (!request) {
      throw new NotFoundException(`solicitud con ID ${id} no existe`);
    }

    return request;
  }

  async aprove(
    id: string,
    fundacionId: string | undefined,
  ): Promise<SolicitudAdopcion> {
    const request = await this.findOne(id);
    this.assertFoundationOwns(request, fundacionId);

    this.aprobadoService.ensureNotTaken(request);

    // Todo o nada: animal adoptado, demás solicitudes cerradas, esta aprobada
    // y sus checkpoints. Si algo falla, no queda ningún cambio a medias.
    await this.dataSource.transaction(async (manager) => {
      // Primero el animal: si no está en_proceso responde 409 antes de escribir.
      await this.animalsService.updateStatusFromRequest(
        request.animalId,
        AnimalStatus.ADOPTED,
        manager,
      );

      await manager.update(
        SolicitudAdopcion,
        { id: Not(id), animalId: request.animalId },
        { estado: EstadoSolicitud.CERRADA_POR_OTRA_ADOPCION },
      );

      // La fecha la pone PostgreSQL, con el mismo reloj que fecha_solicitud
      // (default now()), para que se cumpla CHK_solicitud_fecha_resolucion.
      await manager.update(SolicitudAdopcion, id, {
        estado: EstadoSolicitud.APROBADA,
        fechaResolucion: () => 'CURRENT_TIMESTAMP',
      });

      await this.seguimientoService.crearCheckpointsDeAprobacion(manager, id);
    });

    return this.findOne(id);
  }

  async deny(
    id: string,
    fundacionId: string | undefined,
    motivoRechazo?: string,
  ): Promise<SolicitudAdopcion> {
    const request = await this.findOne(id);
    this.assertFoundationOwns(request, fundacionId);

    if (motivoRechazo !== undefined) {
      request.motivoRechazo = motivoRechazo;
    }

    this.rechazadoService.ensureHasMotive(request);

    request.estado = EstadoSolicitud.RECHAZADA;

    return this.solicitudRepository.save(request);
  }
}
