import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { RolModule } from './rol/rol.module.js';
import { UsuarioModule } from './usuario/usuario.module.js';
import { AuthModule } from './auth/auth.module.js';
import { MailModule } from './mail/mail.module.js';
import { CaptchaModule } from './captcha/captcha.module.js';
import { LogAccesoModule } from './log-acceso/log-acceso.module.js';
import { CategoriaModule } from './categoria/categoria.module.js';
import { PrendaModule } from './prenda/prenda.module.js';
import { VentaModule } from './venta/venta.module.js';
import { PedidoModule } from './pedido/pedido.module.js';
import { ReporteModule } from './reporte/reporte.module.js';
import { SeedModule } from './seed/seed.module.js';
import { AgenteModule } from './agente/agente.module.js';
import { AppController } from './app.controller.js';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 20 }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('DATABASE_URL');
        return {
          type: 'postgres' as const,
          ...(url
            ? { url }
            : {
                host: config.get<string>('DB_HOST', 'localhost'),
                port: Number(config.get('DB_PORT', 5432)),
                username: config.get<string>('DB_USER', 'postgres'),
                password: config.get<string>('DB_PASSWORD', 'postgres'),
                database: config.get<string>('DB_NAME', 'katustyle_db'),
              }),
          ssl:
            config.get<string>('DB_SSL') === 'true'
              ? { rejectUnauthorized: false }
              : false,
          autoLoadEntities: true,
          synchronize: config.get<string>('DB_SYNC') === 'true',
        };
      },
    }),
    RolModule,
    UsuarioModule,
    AuthModule,
    MailModule,
    CaptchaModule,
    LogAccesoModule,
    CategoriaModule,
    PrendaModule,
    VentaModule,
    PedidoModule,
    ReporteModule,
    SeedModule,
    AgenteModule,
  ],
})
export class AppModule {}
