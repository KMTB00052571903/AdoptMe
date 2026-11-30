import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { RequestConUsuario } from '../auth/request-with-user.interface';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { RolUsuario } from '../common/enums/user-role.enum';
import { requestValidationPipe } from '../common/request-validation.pipe';
import { UpdateAdopterProfileDto } from './dto/update-adopter-profile.dto';
import { UpdateFoundationProfileDto } from './dto/update-foundation-profile.dto';
import { ProfileService } from './profile.service';

// Profile screen. Every route needs a session (401) and the user id
// is read from the token, never from the URL or the body.
@Controller('usuarios/perfil')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  findMine(@Req() req: RequestConUsuario) {
    return this.profileService.findProfile(req.user.id);
  }

  @Patch('adoptante')
  @Roles(RolUsuario.ADOPTANTE)
  updateAdopter(
    @Req() req: RequestConUsuario,
    @Body(requestValidationPipe) dto: UpdateAdopterProfileDto,
  ) {
    return this.profileService.updateAdopter(req.user.id, dto);
  }

  @Patch('fundacion')
  @Roles(RolUsuario.FUNDACION)
  updateFoundation(
    @Req() req: RequestConUsuario,
    @Body(requestValidationPipe) dto: UpdateFoundationProfileDto,
  ) {
    return this.profileService.updateFoundation(req.user.id, dto);
  }
}
