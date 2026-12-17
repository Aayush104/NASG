import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(action: string, module: string, description: string, actor?: string): Promise<void> {
    const now = new Date();
    await this.prisma.activityLogs.create({
      data: {
        Action: action,
        Module: module,
        Description: description,
        Actor: actor?.trim() || 'System',
        CreatedAt: now,
        UpdatedAt: now,
        IsDeleted: false,
      },
    });
  }

  actor(username?: string): string {
    return username?.trim() || 'System';
  }
}
