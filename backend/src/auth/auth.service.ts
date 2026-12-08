import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { randomInt } from 'crypto';
import { UsuarioService } from '../usuario/usuario.service.js';
import { LoginDto } from './dto/login.dto.js';
import { CreateUsuarioDto } from '../usuario/dto/create-usuario.dto.js';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyCodeDto,
} from './dto/recovery.dto.js';
import { Usuario } from '../usuario/entities/usuario.entity.js';
import { MailService } from '../mail/mail.service.js';
import { PasswordReset } from './entities/password-reset.entity.js';
import { LogAccesoService } from '../log-acceso/log-acceso.service.js';
import { EventoAcceso } from '../log-acceso/entities/log-acceso.entity.js';

const MINUTOS_EXPIRACION = 5 * 60000;
const MAX_INTENTOS = 3;
const BLOQUEO_MS = 60 * 1000; // 60 segundos para demostración (o configurable)

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(PasswordReset)
    private readonly passwordResetRepo: Repository<PasswordReset>,
    private readonly usuarioService: UsuarioService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private readonly logAccesoService: LogAccesoService,
  ) {}

  async login(loginDto: LoginDto, meta?: { ip?: string; userAgent?: string }) {
    const usuario = await this.usuarioService.findOneByEmailWithRoles(loginDto.email);
    if (!usuario) {
      await this.logAccesoService.registrar({
        usuarioEmail: loginDto.email,
        evento: EventoAcceso.INTENTO_FALLIDO,
        ip: meta?.ip,
        userAgent: meta?.userAgent,
      });
      throw new UnauthorizedException('El email no está registrado');
    }

    if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > new Date()) {
      const segundos = Math.ceil((usuario.bloqueadoHasta.getTime() - Date.now()) / 1000);
      throw new UnauthorizedException(
        `Cuenta bloqueada temporalmente. Intente nuevamente en ${segundos} segundos`,
      );
    }

    const passwordValida = await bcrypt.compare(loginDto.password, usuario.password);
    if (!passwordValida) {
      const intentos = usuario.intentosFallidos + 1;
      await this.logAccesoService.registrar({
        idUsuario: usuario.idUsuario,
        usuarioEmail: usuario.email,
        evento: EventoAcceso.INTENTO_FALLIDO,
        ip: meta?.ip,
        userAgent: meta?.userAgent,
      });

      if (intentos >= MAX_INTENTOS) {
        const bloqueadoHasta = new Date(Date.now() + BLOQUEO_MS);
        await this.usuarioService.updateTries(usuario.idUsuario, 0, bloqueadoHasta);
        await this.logAccesoService.registrar({
          idUsuario: usuario.idUsuario,
          usuarioEmail: usuario.email,
          evento: EventoAcceso.BLOQUEO_SEGURIDAD,
          ip: meta?.ip,
          userAgent: meta?.userAgent,
        });
        throw new UnauthorizedException(
          `Superaste los ${MAX_INTENTOS} intentos permitidos. Cuenta bloqueada temporalmente por 60 segundos`,
        );
      }

      await this.usuarioService.updateTries(usuario.idUsuario, intentos, null);
      throw new UnauthorizedException(
        `Contraseña incorrecta. Le quedan ${MAX_INTENTOS - intentos} de ${MAX_INTENTOS} intentos`,
      );
    }

    if (usuario.intentosFallidos > 0 || usuario.bloqueadoHasta) {
      await this.usuarioService.updateTries(usuario.idUsuario, 0, null);
    }

    await this.logAccesoService.registrar({
      idUsuario: usuario.idUsuario,
      usuarioEmail: usuario.email,
      evento: EventoAcceso.INGRESO_EXITOSO,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return {
      mensaje: 'Login exitoso',
      ...(await this.tokenGenerator(usuario)),
    };
  }

  async register(registerDto: CreateUsuarioDto, meta?: { ip?: string; userAgent?: string }) {
    const newUsuario = await this.usuarioService.create(registerDto);
    const conRoles = await this.usuarioService.findOneByEmailWithRoles(newUsuario.email);

    await this.logAccesoService.registrar({
      idUsuario: newUsuario.idUsuario,
      usuarioEmail: newUsuario.email,
      evento: EventoAcceso.INGRESO_EXITOSO,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return {
      mensaje: 'Usuario registrado correctamente',
      ...(conRoles ? await this.tokenGenerator(conRoles) : {}),
    };
  }

  async logout(user: { idUsuario: number; email: string }, meta?: { ip?: string; userAgent?: string }) {
    await this.logAccesoService.registrar({
      idUsuario: user.idUsuario,
      usuarioEmail: user.email,
      evento: EventoAcceso.SALIDA_SISTEMA,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });
    return { mensaje: 'Sesión cerrada correctamente' };
  }

  async changePassword(idUsuario: number, email: string, dto: ChangePasswordDto) {
    const usuario = await this.usuarioService.findOneWithPassword(idUsuario);
    if (!usuario || !(await bcrypt.compare(dto.passwordActual, usuario.password))) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }
    if (dto.passwordActual === dto.newPassword) {
      throw new BadRequestException('La contraseña nueva no puede ser igual a la actual');
    }

    await this.usuarioService.updatePassword(idUsuario, await bcrypt.hash(dto.newPassword, 10), false);
    const actualizado = await this.usuarioService.findOneByEmailWithRoles(email);
    if (!actualizado) throw new BadRequestException('Usuario no encontrado');

    return {
      mensaje: 'Contraseña cambiada correctamente',
      ...(await this.tokenGenerator(actualizado)),
    };
  }

  async sendRecoveryCode(dto: ForgotPasswordDto, meta?: { ip?: string; userAgent?: string }) {
    const usuario = await this.usuarioService.findOneByEmail(dto.email);
    if (!usuario) {
      throw new NotFoundException('Si el email está registrado se enviará un código');
    }

    await this.passwordResetRepo.update(
      { idUsuario: usuario.idUsuario, usado: false },
      { usado: true },
    );

    const codigo = randomInt(0, 1000000).toString().padStart(6, '0');
    const reset = this.passwordResetRepo.create({
      idUsuario: usuario.idUsuario,
      codigoHash: await bcrypt.hash(codigo, 10),
      expiraEn: new Date(Date.now() + MINUTOS_EXPIRACION),
    });
    await this.passwordResetRepo.save(reset);

    const mailRes = await this.mailService.sendRecoveryCode(usuario.email, usuario.nombre, codigo);

    await this.logAccesoService.registrar({
      idUsuario: usuario.idUsuario,
      usuarioEmail: usuario.email,
      evento: EventoAcceso.RECUPERACION_CLAVE,
      ip: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return {
      mensaje: 'Código de recuperación generado correctamente',
      ...(mailRes.simulado ? { codigoDev: codigo } : {}),
    };
  }

  async verifyCode(dto: VerifyCodeDto) {
    await this.validateCode(dto.email, dto.codigo);
    return { mensaje: 'Código verificado correctamente' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { usuario, verify } = await this.validateCode(dto.email, dto.codigo);
    await this.usuarioService.updatePassword(usuario.idUsuario, await bcrypt.hash(dto.newPassword, 10));
    verify.usado = true;
    await this.passwordResetRepo.save(verify);
    return { mensaje: 'Contraseña restablecida correctamente' };
  }

  private async validateCode(email: string, codigo: string) {
    const usuario = await this.usuarioService.findOneByEmail(email);
    if (!usuario) throw new BadRequestException('Código inválido o expirado');

    const verify = await this.passwordResetRepo.findOne({
      where: { idUsuario: usuario.idUsuario, usado: false },
      order: { creadoEn: 'DESC' },
    });

    if (!verify || verify.expiraEn < new Date()) {
      throw new BadRequestException('Código inválido o expirado');
    }
    if (verify.intentos >= MAX_INTENTOS) {
      throw new BadRequestException('Demasiados intentos. Solicite un nuevo código');
    }

    const valido = await bcrypt.compare(codigo, verify.codigoHash);
    if (!valido) {
      verify.intentos++;
      await this.passwordResetRepo.save(verify);
      throw new BadRequestException('Código inválido o expirado');
    }
    return { usuario, verify };
  }

  private async tokenGenerator(usuario: Usuario) {
    const roles = usuario.roles.map((r) => r.rol.nombreRol);
    const payload = {
      idUsuario: usuario.idUsuario,
      nombre: usuario.nombre,
      usuario: usuario.username,
      email: usuario.email,
      roles,
      debeCambiarPassword: usuario.debeCambiarPassword,
    };
    const token = await this.jwtService.signAsync(payload);
    return {
      token,
      idUsuario: usuario.idUsuario,
      nombre: usuario.nombre,
      usuario: usuario.username,
      email: usuario.email,
      roles,
      debeCambiarPassword: usuario.debeCambiarPassword,
    };
  }
}
