import { Injectable } from '@nestjs/common';
import type { News } from '../../generated/prisma/client.js';
import { AuditService } from '../../audit/audit.service.js';
import { ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../../common/enums.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../../common/pagination.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { NewsDto } from './news.dto.js';

@Injectable()
export class NewsService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const status = parseContentStatus(query.statusFilter);
    const where = {
      IsDeleted: false,
      ...(query.searchTerm ? { OR: [
        { Title: { contains: query.searchTerm } },
        { Category: { contains: query.searchTerm } },
        { ShortDescription: { contains: query.searchTerm } },
      ] } : {}),
      ...(status !== undefined ? { Status: status === ContentStatus.Draft ? { in: draftDatabaseStatuses } : status } : {}),
      ...(query.categoryFilter ? { Category: query.categoryFilter } : {}),
    };
    const direction = query.sortDirection;
    const orderBy = query.sortBy?.toLowerCase() === 'title' ? { Title: direction }
      : query.sortBy?.toLowerCase() === 'publishdate' ? { PublishDate: direction }
      : { CreatedAt: 'desc' as const };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.news.count({ where }),
      this.prisma.news.findMany({ where, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.toDto(record)), total, query);
  }

  async getById(id: number) {
    const record = await this.prisma.news.findFirst({ where: { Id: id, IsDeleted: false } });
    return record ? this.toDto(record) : null;
  }

  async create(dto: NewsDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.news.create({ data: {
      Title: dto.title,
      Category: dto.category,
      ShortDescription: dto.shortDescription,
      FullContent: dto.fullContent,
      FeaturedImage: dto.featuredImage ?? null,
      Tags: dto.tags ?? null,
      PublishDate: dto.publishDate ? this.dateOnly(dto.publishDate) : null,
      Status: ContentStatus.Draft,
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: false,
      CreatedBy: actor ?? null,
    } });
    await this.audit.log('Created', 'News', `Created News: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async update(id: number, dto: NewsDto, actor?: string) {
    const exists = await this.getRecord(id);
    if (!exists) return null;
    const record = await this.prisma.news.update({ where: { Id: id }, data: {
      Title: dto.title,
      Category: dto.category,
      ShortDescription: dto.shortDescription,
      FullContent: dto.fullContent,
      FeaturedImage: dto.featuredImage ?? null,
      Tags: dto.tags ?? null,
      PublishDate: dto.publishDate ? this.dateOnly(dto.publishDate) : null,
      UpdatedAt: new Date(),
      UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'News', `Updated News: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async softDelete(id: number, actor?: string): Promise<boolean> {
    const record = await this.getRecord(id);
    if (!record) return false;
    const now = new Date();
    await this.prisma.news.update({ where: { Id: id }, data: {
      IsDeleted: true, DeletedAt: now, Status: ContentStatus.Deleted, UpdatedAt: now, UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'News', `Updated News: ${record.Title}`, actor);
    return true;
  }

  async changeStatus(id: number, status: ContentStatus, actor?: string): Promise<boolean> {
    const record = await this.getRecord(id);
    if (!record) return false;
    await this.prisma.news.update({ where: { Id: id }, data: {
      Status: status,
      PublishDate: status === ContentStatus.Published && !record.PublishDate ? new Date() : record.PublishDate,
      UpdatedAt: new Date(),
      UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'News', `Updated News: ${record.Title}`, actor);
    return true;
  }

  private getRecord(id: number) {
    return this.prisma.news.findFirst({ where: { Id: id, IsDeleted: false } });
  }

  private dateOnly(value: string): Date {
    return new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
  }

  private toDto(record: News) {
    return {
      id: record.Id,
      title: record.Title,
      category: record.Category,
      shortDescription: record.ShortDescription,
      fullContent: record.FullContent,
      featuredImage: record.FeaturedImage,
      tags: record.Tags,
      publishDate: record.PublishDate,
      status: contentStatusLabel(record.Status),
      statusLabel: contentStatusLabel(record.Status),
      createdAt: record.CreatedAt,
      updatedAt: record.UpdatedAt,
      createdBy: record.CreatedBy,
    };
  }
}
