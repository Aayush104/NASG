import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { AnnouncementController } from './announcement.controller.js';
import { AnnouncementService } from './announcement.service.js';

@Module({ imports: [AuthModule], controllers: [AnnouncementController], providers: [AnnouncementService] })
export class AnnouncementModule {}
