import { Injectable } from '@nestjs/common';
import { paginate, paginationArgs, type PaginationQueryDto } from '../common/pagination.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}
  async all(query: PaginationQueryDto) {
    const where = { IsDeleted: false, ...(query.searchTerm ? { OR: [
      { Action: { contains: query.searchTerm, mode: 'insensitive' as const } },
      { Module: { contains: query.searchTerm, mode: 'insensitive' as const } },
      { Description: { contains: query.searchTerm, mode: 'insensitive' as const } },
      { Actor: { contains: query.searchTerm, mode: 'insensitive' as const } },
    ] } : {}) };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.activityLogs.count({ where }),
      this.prisma.activityLogs.findMany({ where, orderBy: { CreatedAt: 'desc' }, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => ({ id: record.Id, action: record.Action, module: record.Module, description: record.Description, actor: record.Actor, createdAt: record.CreatedAt })), total, query);
  }
}
