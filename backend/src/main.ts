import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { UPLOADS_DIR } from './common/multer.config.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', 1);
  app.setGlobalPrefix('api');
  app.useStaticAssets(UPLOADS_DIR, { prefix: '/uploads' });

  app.enableCors({
    origin: (process.env.FRONT_URL ?? 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:8080')
      .split(',')
      .map((u) => u.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    methods: 'GET,HEAD,PUT,PATCH,DELETE,POST',
    allowedHeaders: ['Content-Type', 'Authorization', 'cf-turnstile-response'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('KatuStyle API')
    .setDescription('API REST para gestión de chompas y poleras en El Alto (TAW251)')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  app.use(
    '/reference',
    apiReference({
      content: document,
      theme: 'elysiajs',
    }),
  );

  await app.listen(process.env.PORT ?? 3001);
}

await bootstrap();
