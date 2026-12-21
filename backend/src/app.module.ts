import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ActivityModule } from './activity/activity.module.js';
import { AuditModule } from './audit/audit.module.js';
import { AuthModule } from './auth/auth.module.js';
import { validateEnvironment } from './config/env.js';
import { AnnouncementModule } from './content/announcements/announcement.module.js';
import { BlogModule } from './content/blogs/blog.module.js';
import { ConferenceModule } from './content/conferences/conference.module.js';
import { EventModule } from './content/events/event.module.js';
import { NewsModule } from './content/news/news.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';
import { GalleryModule } from './gallery/gallery.module.js';
import { HealthController } from './health.controller.js';
import { MembershipModule } from './membership/membership.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { SeedModule } from './seed/seed.module.js';
import { UploadModule } from './uploads/upload.module.js';
import { UsersModule } from './users/users.module.js';

import { WebsiteModule } from './website/website.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    PrismaModule, AuditModule, AuthModule, SeedModule,
    NewsModule, EventModule, BlogModule, AnnouncementModule, ConferenceModule,
    GalleryModule, MembershipModule, UsersModule, DashboardModule, ActivityModule, UploadModule, WebsiteModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
