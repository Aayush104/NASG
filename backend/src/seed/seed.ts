import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';

const application = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn', 'log'] });
await application.close();
