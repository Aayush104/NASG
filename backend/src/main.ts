import 'reflect-metadata';
import { BadRequestException, Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import express from 'express';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { AppModule } from './app.module.js';
import { failure } from './common/api-response.js';
import { ApiExceptionFilter } from './common/http-exception.filter.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bufferLogs: true });
  app.enableShutdownHooks();
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');
  const origins = config.getOrThrow<string>('CORS_ORIGINS').split(',').map((origin) => origin.trim()).filter(Boolean);
  const uploadDirectory = resolve(process.cwd(), config.getOrThrow<string>('UPLOAD_DIRECTORY'));

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(compression());
  app.useBodyParser('json', { limit: '1mb' });
  app.use('/uploads', express.static(uploadDirectory, { index: false, fallthrough: true, maxAge: '1d' }));
  app.enableCors({ origin: origins, credentials: true, methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] });
  app.useGlobalPipes(new ValidationPipe({
    transform: true, whitelist: true, forbidNonWhitelisted: false,
    transformOptions: { enableImplicitConversion: true },
    exceptionFactory: (errors) => new BadRequestException(failure('Validation failed.', errors.flatMap((error) => Object.values(error.constraints ?? {})))),
  }));
  app.useGlobalFilters(new ApiExceptionFilter());

  const swagger = new DocumentBuilder().setTitle('CRM Website CMS API').setDescription('Node.js API for News, Events, Blogs, Announcements, Conferences, Gallery, Membership, Users, Dashboard and Activity.').setVersion('2.0').addBearerAuth().build();
  SwaggerModule.setup('swagger', app, SwaggerModule.createDocument(app, swagger));

  const port = config.getOrThrow<number>('PORT');
  await app.listen(port, config.get<string>('HOST') ?? '0.0.0.0');
  logger.log(`CRM CMS API listening on http://localhost:${port}`);
}

void bootstrap();
