import { Injectable, NotFoundException } from '@nestjs/common';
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

  async create(
    createSolicitudDto: CreateSolicitudDto,
  ): Promise<SolicitudAdopcion> {
    const adoptante = await this.adoptanteRepository.findOneBy({
      id: createSolicitudDto.adoptanteId,
    });

    if (!adoptante) {
      throw new NotFoundException(
        `Adoptante con ID ${createSolicitudDto.adoptanteId} no existe`,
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

  async findAll(): Promise<SolicitudAdopcion[]> {
    return this.solicitudRepository.find({
      relations: {
        adoptante: true,
        animal: true,
      },
    });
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

  async aprove(id: string): Promise<SolicitudAdopcion> {
    const request = await this.findOne(id);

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

  async deny(id: string, motivoRechazo?: string): Promise<SolicitudAdopcion> {
    const request = await this.findOne(id);

    if (motivoRechazo !== undefined) {
      request.motivoRechazo = motivoRechazo;
    }

    this.rechazadoService.ensureHasMotive(request);

    request.estado = EstadoSolicitud.RECHAZADA;

    return this.solicitudRepository.save(request);
  }
}
