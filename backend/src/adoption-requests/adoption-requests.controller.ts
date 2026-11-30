import {
  Body,
  Post,
  Patch,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  ValidationPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { SolicitudesService } from './adoption-requests.service';
import { CreateSolicitudDto } from './dto/create-adoption-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { RolUsuario } from 'src/common/enums/user-role.enum';
import type { RequestConUsuario } from '../auth/request-with-user.interface';

const requestValidationPipe = new ValidationPipe({
  transform: true,
  whitelist: true,
  forbidNonWhitelisted: true,
});

@Controller('solicitudes')
export class SolicitudesController {
  constructor(private readonly solicitudesService: SolicitudesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.ADOPTANTE)
  create(
    @Req() req: RequestConUsuario,
    @Body(requestValidationPipe) createSolicitudDto: CreateSolicitudDto,
  ) {
    // The adopter comes from the token, not from the body.
    return this.solicitudesService.create(
      createSolicitudDto,
      req.user.adoptanteId,
    );
  }

  // Each user only receives their own requests (see the service).
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() req: RequestConUsuario) {
    return this.solicitudesService.findAll(req.user);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(
    @Req() req: RequestConUsuario,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.solicitudesService.findOneForUser(id, req.user);
  }

  @Patch(':id/aprobar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.FUNDACION)
  markAproved(
    @Req() req: RequestConUsuario,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.solicitudesService.aprove(id, req.user.fundacionId);
  }

  @Patch(':id/rechazar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolUsuario.FUNDACION)
  markDenied(
    @Req() req: RequestConUsuario,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('motivoRechazo') motivoRechazo: string,
  ) {
    return this.solicitudesService.deny(
      id,
      req.user.fundacionId,
      motivoRechazo,
    );
  }
}
