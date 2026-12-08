import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { AuthGuard } from './guards/auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { PasswordReset } from './entities/password-reset.entity.js';
import { UsuarioModule } from '../usuario/usuario.module.js';
import { MailModule } from '../mail/mail.module.js';
import { CaptchaModule } from '../captcha/captcha.module.js';
import { LogAccesoModule } from '../log-acceso/log-acceso.module.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([PasswordReset]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '2h' },
      }),
    }),
    UsuarioModule,
    MailModule,
    CaptchaModule,
    forwardRef(() => LogAccesoModule),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, RolesGuard],
  exports: [AuthGuard, RolesGuard, JwtModule],
})
export class AuthModule {}
