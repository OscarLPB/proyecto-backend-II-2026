import { BadRequestException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { CaptchaService } from './captcha.service.js';

@Injectable()
export class CaptchaGuard implements CanActivate {
  constructor(private readonly captchaService: CaptchaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = request.headers['cf-turnstile-response'] as string | undefined;

    if (!token) {
      throw new BadRequestException('Falta el token de verificación captcha');
    }

    await this.captchaService.verify(token, request.ip);
    return true;
  }
}
