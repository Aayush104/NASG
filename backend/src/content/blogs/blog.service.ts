import { Injectable } from '@nestjs/common';
import type { Blogs } from '../../generated/prisma/client.js';
import { AuditService } from '../../audit/audit.service.js';
import { ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../../common/enums.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../../common/pagination.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { BlogDto } from './blog.dto.js';

@Injectable()
export class BlogService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const status = parseContentStatus(query.statusFilter);
    const where = {
      IsDeleted: false,
      ...(query.searchTerm ? { OR: [
        { Title: { contains: query.searchTerm } },
        { Author: { contains: query.searchTerm } },
        { Category: { contains: query.searchTerm } },
      ] } : {}),
      ...(status !== undefined ? { Status: status === ContentStatus.Draft ? { in: draftDatabaseStatuses } : status } : {}),
      ...(query.categoryFilter ? { Category: query.categoryFilter } : {}),
    };
    const direction = query.sortDirection;
    const sort = query.sortBy?.toLowerCase();
    const orderBy = sort === 'title' ? { Title: direction }
      : sort === 'author' ? { Author: direction }
      : sort === 'publishdate' ? { PublishDate: direction }
      : { CreatedAt: 'desc' as const };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.blogs.count({ where }),
      this.prisma.blogs.findMany({ where, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.toDto(record)), total, query);
  }

  async getById(id: number) {
    const record = await this.getRecord(id);
    return record ? this.toDto(record) : null;
  }

  async getBySlug(slug: string) {
    const record = await this.prisma.blogs.findFirst({ where: { Slug: slug, IsDeleted: false } });
    return record ? this.toDto(record) : null;
  }

  async generateUniqueSlug(title: string): Promise<string> {
    const normalized = title.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
    const base = normalized || 'blog';
    let candidate = base;
    let counter = 1;
    while (await this.prisma.blogs.count({ where: { Slug: candidate } })) candidate = `${base}-${counter++}`;
    return candidate;
  }

  async create(dto: BlogDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.blogs.create({ data: {
      Title: dto.title,
      Slug: dto.slug?.trim() || await this.generateUniqueSlug(dto.title),
      FeaturedImage: dto.featuredImage ?? null,
      Author: dto.author,
      Category: dto.category,
      Tags: dto.tags ?? null,
      Content: dto.content,
      SeoTitle: dto.seoTitle ?? null,
      SeoDescription: dto.seoDescription ?? null,
      PublishDate: dto.publishDate ? new Date(dto.publishDate) : null,
      Status: ContentStatus.Draft,
      CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null,
    } });
    await this.audit.log('Created', 'Blog', `Created Blog: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async update(id: number, dto: BlogDto, actor?: string) {
    const existing = await this.getRecord(id);
    if (!existing) return null;
    const record = await this.prisma.blogs.update({ where: { Id: id }, data: {
      Title: dto.title,
      Slug: dto.slug?.trim() || existing.Slug,
      FeaturedImage: dto.featuredImage ?? null,
      Author: dto.author,
      Category: dto.category,
      Tags: dto.tags ?? null,
      Content: dto.content,
      SeoTitle: dto.seoTitle ?? null,
      SeoDescription: dto.seoDescription ?? null,
      PublishDate: dto.publishDate ? new Date(dto.publishDate) : null,
      UpdatedAt: new Date(), UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'Blog', `Updated Blog: ${record.Title}`, actor);
    return this.toDto(record);
  }

  async softDelete(id: number, actor?: string): Promise<boolean> {
    const record = await this.getRecord(id);
    if (!record) return false;
    const now = new Date();
    await this.prisma.blogs.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, Status: ContentStatus.Deleted, UpdatedAt: now, UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'Blog', `Updated Blog: ${record.Title}`, actor);
    return true;
  }

  async changeStatus(id: number, status: ContentStatus, actor?: string): Promise<boolean> {
    const record = await this.getRecord(id);
    if (!record) return false;
    await this.prisma.blogs.update({ where: { Id: id }, data: {
      Status: status,
      PublishDate: status === ContentStatus.Published && !record.PublishDate ? new Date() : record.PublishDate,
      UpdatedAt: new Date(), UpdatedBy: actor ?? null,
    } });
    await this.audit.log('Updated', 'Blog', `Updated Blog: ${record.Title}`, actor);
    return true;
  }

  private getRecord(id: number) { return this.prisma.blogs.findFirst({ where: { Id: id, IsDeleted: false } }); }

  private toDto(record: Blogs) {
    return {
      id: record.Id, title: record.Title, slug: record.Slug, featuredImage: record.FeaturedImage,
      author: record.Author, category: record.Category, tags: record.Tags, content: record.Content,
      seoTitle: record.SeoTitle, seoDescription: record.SeoDescription, publishDate: record.PublishDate,
      status: contentStatusLabel(record.Status), statusLabel: contentStatusLabel(record.Status),
      createdAt: record.CreatedAt, updatedAt: record.UpdatedAt, createdBy: record.CreatedBy,
    };
  }
}
