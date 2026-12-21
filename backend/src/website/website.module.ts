import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { WebsiteController } from './website.controller.js';
import { WebsiteService } from './website.service.js';

@Module({ imports: [AuthModule, AuditModule], controllers: [WebsiteController], providers: [WebsiteService] })
export class WebsiteModule {}
