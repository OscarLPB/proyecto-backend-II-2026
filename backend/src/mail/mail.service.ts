import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly apiUrl = 'https://api.brevo.com/v3/smtp/email';

  constructor(private readonly config: ConfigService) {}

  async sendRecoveryCode(email: string, username: string, codigo: string): Promise<{ simulado: boolean }> {
    const apiKey = this.config.get<string>('BREVO_API_KEY');
    const fromEmail = this.config.get<string>('BREVO_FROM_MAIL');

    if (!apiKey || !fromEmail) {
      this.logger.warn(`[DEV MAIL] Código de recuperación para ${email} (${username}): ${codigo}`);
      return { simulado: true };
    }

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: this.config.get<string>('BREVO_FROM_NAME') ?? 'KatuStyle El Alto',
          email: fromEmail,
        },
        to: [{ email, name: username }],
        subject: 'Código para restablecer tu contraseña — KatuStyle',
        htmlContent: `
          <p>Hola <b>${username}</b>,</p>
          <p>Tu código de recuperación para KatuStyle es:</p>
          <h1 style="letter-spacing: 6px; color: #7A283A;">${codigo}</h1>
          <p>Expira en 5 minutos. Si no lo solicitaste, ignora este mensaje.</p>
        `,
      }),
    });

    if (!response.ok) {
      this.logger.error(`Brevo respondió ${response.status}: ${await response.text()}`);
      throw new InternalServerErrorException('No se pudo enviar el correo de recuperación');
    }

    return { simulado: false };
  }
}
