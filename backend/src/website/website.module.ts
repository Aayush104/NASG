import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { WebsiteController } from './website.controller.js';
import { WebsiteService } from './website.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [WebsiteController],
  providers: [WebsiteService],
})
export class WebsiteModule {}
