import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Usuario } from './entities/user.entity';
import { Fundacion } from './entities/foundation.entity';
import { Adoptante } from './entities/adopter.entity';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';

// Registra las entidades de usuarios; con autoLoadEntities se añaden a la conexión.
// ProfileController expone el perfil del usuario de la sesión.
@Module({
  imports: [TypeOrmModule.forFeature([Usuario, Fundacion, Adoptante])],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class UsuariosModule {}
