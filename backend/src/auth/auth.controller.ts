import { Body, Controller, Headers, Ip, Patch, Post, Request, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { CreateUsuarioDto } from '../usuario/dto/create-usuario.dto.js';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyCodeDto,
} from './dto/recovery.dto.js';
import { AuthGuard } from './guards/auth.guard.js';
import { PermitirPasswordTemporal } from './decorators/permitir-password-temporal.decorator.js';
import { CaptchaGuard } from '../captcha/captcha.guard.js';

@ApiTags('Autenticación y Seguridad')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 15, ttl: 60000 } })
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('login')
  @UseGuards(CaptchaGuard)
  @ApiHeader({ name: 'cf-turnstile-response', required: true })
  login(
    @Body() loginDto: LoginDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.authService.login(loginDto, { ip, userAgent });
  }

  @Post('register')
  @UseGuards(CaptchaGuard)
  @ApiHeader({ name: 'cf-turnstile-response', required: true })
  register(
    @Body() registerDto: CreateUsuarioDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.authService.register(registerDto, { ip, userAgent });
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  logout(
    @Request() req: any,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.authService.logout(req.user, { ip, userAgent });
  }

  @Patch('change-password')
  @UseGuards(AuthGuard)
  @PermitirPasswordTemporal()
  changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user.idUsuario, req.user.email, dto);
  }

  @Post('send-recovery-code')
  sendRecoveryCode(
    @Body() dto: ForgotPasswordDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.authService.sendRecoveryCode(dto, { ip, userAgent });
  }

  @Post('verify-code')
  verifyCode(@Body() dto: VerifyCodeDto) {
    return this.authService.verifyCode(dto);
  }

  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
