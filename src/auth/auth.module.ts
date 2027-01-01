import { Global, Module } from '@nestjs/common';
import { UsuariosModule } from '../usuarios/usuarios.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ClavesService } from './claves.service';
import { TokensService } from './tokens.service';

// Global para usar @Autenticado() en cualquier modulo sin importarlo
@Global()
@Module({
  imports: [UsuariosModule],
  controllers: [AuthController],
  providers: [AuthService, ClavesService, TokensService],
  exports: [TokensService],
})
export class AuthModule {}
