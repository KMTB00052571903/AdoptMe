import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SolicitudAdopcion } from './entities/adoption-request.entity';
import { SolicitudesController } from './adoption-requests.controller';
import { SolicitudesService } from './adoption-requests.service';
import { AprobadoService } from './rules/request-approval.service';
import { RechazadoService } from './rules/request-rejection.service';
import { AnimalsModule } from '../animals/animals.module';
import { SeguimientoModule } from '../tracking/tracking.module';
import { Adoptante } from '../users/entities/adopter.entity';

// Registra la entidad de solicitudes; con autoLoadEntities se añade a la conexión.
// SeguimientoModule aporta SeguimientoService para crear los checkpoints al aprobar.
@Module({
  imports: [
    TypeOrmModule.forFeature([SolicitudAdopcion, Adoptante]),
    AnimalsModule,
    SeguimientoModule,
  ],
  providers: [SolicitudesService, AprobadoService, RechazadoService],
  controllers: [SolicitudesController],
})
export class SolicitudesModule {}
