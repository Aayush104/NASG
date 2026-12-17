import { Injectable } from '@nestjs/common';
import type { Announcements } from '../../generated/prisma/client.js';
import { AuditService } from '../../audit/audit.service.js';
import { AnnouncementPriority, ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../../common/enums.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../../common/pagination.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { AnnouncementDto } from './announcement.dto.js';

@Injectable()
export class AnnouncementService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const status = parseContentStatus(query.statusFilter);
    const priority = this.parsePriority(query.priorityFilter);
    const where = {
      IsDeleted: false,
      ...(query.searchTerm ? { OR: [{ Title: { contains: query.searchTerm } }, { Description: { contains: query.searchTerm } }] } : {}),
      ...(status !== undefined ? { Status: status === ContentStatus.Draft ? { in: draftDatabaseStatuses } : status } : {}),
      ...(priority !== undefined ? { Priority: priority } : {}),
    };
    const direction = query.sortDirection;
    const sort = query.sortBy?.toLowerCase();
    const orderBy = sort === 'title' ? { Title: direction }
      : sort === 'priority' ? { Priority: direction }
      : sort === 'date' ? { AnnouncementDate: direction }
      : [{ Priority: 'desc' as const }, { AnnouncementDate: 'desc' as const }];
    const [total, records] = await this.prisma.$transaction([
      this.prisma.announcements.count({ where }),
      this.prisma.announcements.findMany({ where, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.toDto(record)), total, query);
  }

  async active() {
    const now = new Date();
    const records = await this.prisma.announcements.findMany({
      where: {
        IsDeleted: false,
        Status: ContentStatus.Published,
        AND: [
          { OR: [{ StartDate: null }, { StartDate: { lte: now } }] },
          { OR: [{ EndDate: null }, { EndDate: { gte: now } }] },
        ],
      },
      orderBy: [{ Priority: 'desc' }, { AnnouncementDate: 'desc' }],
    });
    return records.map((record) => this.toDto(record));
  }

  async getById(id: number) { const record = await this.getRecord(id); return record ? this.toDto(record) : null; }

  async create(dto: AnnouncementDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.announcements.create({ data: {
      Title: dto.title, Description: dto.description, AnnouncementDate: new Date(dto.announcementDate),
      Priority: this.priority(dto.priority), AttachmentUrl: dto.attachmentUrl ?? null,
      StartDate: dto.startDate ? new Date(dto.startDate) : null, EndDate: dto.endDate ? new Date(dto.endDate) : null,
      Status: ContentStatus.Draft, CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null,
    } });
    await this.audit.log('Created', 'Announcement', `Created Announcement: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async update(id: number, dto: AnnouncementDto, actor?: string) {
    if (!await this.getRecord(id)) return null;
    const record = await this.prisma.announcements.update({ where: { Id: id }, data: {
      Title: dto.title, Description: dto.description, AnnouncementDate: new Date(dto.announcementDate),
      Priority: this.priority(dto.priority), AttachmentUrl: dto.attachmentUrl ?? null,
      StartDate: dto.startDate ? new Date(dto.startDate) : null, EndDate: dto.endDate ? new Date(dto.endDate) : null,
      UpdatedAt: new Date(), UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'Announcement', `Updated Announcement: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async softDelete(id: number, actor?: string) {
    const record = await this.getRecord(id); if (!record) return false;
    const now = new Date();
    await this.prisma.announcements.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, Status: ContentStatus.Deleted, UpdatedAt: now, UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'Announcement', `Updated Announcement: ${record.Title}`, actor);
    return true;
  }

  async changeStatus(id: number, status: ContentStatus, actor?: string) {
    const record = await this.getRecord(id); if (!record) return false;
    await this.prisma.announcements.update({ where: { Id: id }, data: { Status: status, UpdatedAt: new Date(), UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'Announcement', `Updated Announcement: ${record.Title}`, actor);
    return true;
  }

  private getRecord(id: number) { return this.prisma.announcements.findFirst({ where: { Id: id, IsDeleted: false } }); }
  private parsePriority(value?: string): number | undefined { if (!value) return undefined; const entry = AnnouncementPriority[value as keyof typeof AnnouncementPriority]; return typeof entry === 'number' ? entry : undefined; }
  private priority(value: AnnouncementDto['priority']): number { return typeof value === 'number' ? value : AnnouncementPriority[value]; }
  private toDto(record: Announcements) { const priority = AnnouncementPriority[record.Priority] ?? 'Normal'; return {
    id: record.Id, title: record.Title, description: record.Description, announcementDate: record.AnnouncementDate,
    priority, priorityLabel: priority, attachmentUrl: record.AttachmentUrl, startDate: record.StartDate, endDate: record.EndDate,
    status: contentStatusLabel(record.Status), statusLabel: contentStatusLabel(record.Status), createdAt: record.CreatedAt,
    updatedAt: record.UpdatedAt, createdBy: record.CreatedBy,
  }; }
}
