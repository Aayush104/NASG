import { Injectable } from '@nestjs/common';
import type { GalleryAlbums, GalleryImages } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { ContentStatus, contentStatusLabel, draftDatabaseStatuses, parseContentStatus } from '../common/enums.js';
import { paginate, paginationArgs, type PaginationQueryDto } from '../common/pagination.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AlbumDto, GalleryImageDto, ReorderImagesDto } from './gallery.dto.js';

type AlbumWithImages = GalleryAlbums & { GalleryImages: GalleryImages[] };

@Injectable()
export class GalleryService {
  constructor(private readonly prisma: PrismaService, private readonly audit: AuditService) {}

  async getAll(query: PaginationQueryDto) {
    const status = parseContentStatus(query.statusFilter);
    const where = {
      IsDeleted: false,
      ...(query.searchTerm ? { AlbumName: { contains: query.searchTerm } } : {}),
      ...(status !== undefined ? { Status: status === ContentStatus.Draft ? { in: draftDatabaseStatuses } : status } : {}),
    };
    const direction = query.sortDirection;
    const orderBy = query.sortBy?.toLowerCase() === 'name' ? { AlbumName: direction }
      : query.sortBy?.toLowerCase() === 'date' ? { AlbumDate: direction }
      : { CreatedAt: 'desc' as const };
    const [total, records] = await this.prisma.$transaction([
      this.prisma.galleryAlbums.count({ where }),
      this.prisma.galleryAlbums.findMany({ where, include: { GalleryImages: { where: { IsDeleted: false }, orderBy: { SortOrder: 'asc' } } }, orderBy, ...paginationArgs(query) }),
    ]);
    return paginate(records.map((record) => this.albumDto(record)), total, query);
  }

  async getAlbum(id: number) { const record = await this.albumRecord(id); return record ? this.albumDto(record) : null; }

  async createAlbum(dto: AlbumDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.galleryAlbums.create({
      data: {
        AlbumName: dto.albumName, Description: dto.description ?? null, CoverImage: dto.coverImage || null,
        AlbumDate: this.dateOnly(dto.albumDate), Status: ContentStatus.Draft, CreatedAt: now, UpdatedAt: now,
        IsDeleted: false, CreatedBy: actor ?? null,
        GalleryImages: { create: dto.images.map((image, index) => ({
          ImageUrl: image.imageUrl, Caption: image.caption ?? null, SortOrder: index, Status: ContentStatus.Draft,
          CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null,
        })) },
      },
      include: { GalleryImages: { where: { IsDeleted: false }, orderBy: { SortOrder: 'asc' } } },
    });
    await this.audit.log('Created', 'GalleryAlbum', `Created GalleryAlbum: ${record.AlbumName}`, actor);
    return this.albumDto(record);
  }

  async updateAlbum(id: number, dto: AlbumDto, actor?: string) {
    if (!await this.albumRecord(id)) return null;
    const record = await this.prisma.galleryAlbums.update({
      where: { Id: id },
      data: { AlbumName: dto.albumName, Description: dto.description ?? null, CoverImage: dto.coverImage || null, AlbumDate: this.dateOnly(dto.albumDate), UpdatedAt: new Date(), UpdatedBy: actor ?? null },
      include: { GalleryImages: { where: { IsDeleted: false }, orderBy: { SortOrder: 'asc' } } },
    });
    await this.audit.log('Updated', 'GalleryAlbum', `Updated GalleryAlbum: ${record.AlbumName}`, actor);
    return this.albumDto(record);
  }

  async deleteAlbum(id: number, actor?: string) {
    const record = await this.albumRecord(id); if (!record) return false; const now = new Date();
    await this.prisma.galleryAlbums.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, Status: ContentStatus.Deleted, UpdatedAt: now, UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'GalleryAlbum', `Updated GalleryAlbum: ${record.AlbumName}`, actor); return true;
  }

  async changeAlbumStatus(id: number, status: ContentStatus, actor?: string) {
    const record = await this.albumRecord(id); if (!record) return false;
    await this.prisma.galleryAlbums.update({ where: { Id: id }, data: { Status: status, UpdatedAt: new Date(), UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'GalleryAlbum', `Updated GalleryAlbum: ${record.AlbumName}`, actor); return true;
  }

  async getImages(albumId: number) { const records = await this.prisma.galleryImages.findMany({ where: { AlbumId: albumId, IsDeleted: false }, orderBy: { SortOrder: 'asc' } }); return records.map((record) => this.imageDto(record)); }
  async getImage(id: number) { const record = await this.imageRecord(id); return record ? this.imageDto(record) : null; }

  async addImage(dto: GalleryImageDto, actor?: string) {
    const now = new Date();
    const record = await this.prisma.galleryImages.create({ data: { AlbumId: dto.albumId, ImageUrl: dto.imageUrl, Caption: dto.caption ?? null, SortOrder: dto.sortOrder, Status: ContentStatus.Draft, CreatedAt: now, UpdatedAt: now, IsDeleted: false, CreatedBy: actor ?? null } });
    await this.audit.log('Created', 'GalleryImage', `Created GalleryImage`, actor); return this.imageDto(record);
  }

  async updateImage(id: number, dto: GalleryImageDto, actor?: string) {
    if (!await this.imageRecord(id)) return null;
    const record = await this.prisma.galleryImages.update({ where: { Id: id }, data: { ImageUrl: dto.imageUrl, Caption: dto.caption ?? null, SortOrder: dto.sortOrder, UpdatedAt: new Date(), UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'GalleryImage', 'Updated GalleryImage', actor); return this.imageDto(record);
  }

  async deleteImage(id: number, actor?: string) {
    if (!await this.imageRecord(id)) return false; const now = new Date();
    await this.prisma.galleryImages.update({ where: { Id: id }, data: { IsDeleted: true, DeletedAt: now, Status: ContentStatus.Deleted, UpdatedAt: now, UpdatedBy: actor ?? null } });
    await this.audit.log('Updated', 'GalleryImage', 'Updated GalleryImage', actor); return true;
  }

  async reorder(albumId: number, dto: ReorderImagesDto, actor?: string) {
    const existing = await this.prisma.galleryImages.findMany({ where: { AlbumId: albumId, Id: { in: dto.items.map((item) => item.imageId) }, IsDeleted: false }, select: { Id: true } });
    const valid = new Set(existing.map((item) => item.Id));
    await this.prisma.$transaction(dto.items.filter((item) => valid.has(item.imageId)).map((item) => this.prisma.galleryImages.update({ where: { Id: item.imageId }, data: { SortOrder: item.sortOrder, UpdatedAt: new Date(), UpdatedBy: actor ?? null } })));
    await this.audit.log('Updated', 'GalleryImage', `Reordered images in album ${albumId}`, actor); return true;
  }

  private albumRecord(id: number) { return this.prisma.galleryAlbums.findFirst({ where: { Id: id, IsDeleted: false }, include: { GalleryImages: { where: { IsDeleted: false }, orderBy: { SortOrder: 'asc' } } } }); }
  private imageRecord(id: number) { return this.prisma.galleryImages.findFirst({ where: { Id: id, IsDeleted: false } }); }
  private dateOnly(value: string) { return new Date(`${value.slice(0, 10)}T00:00:00.000Z`); }
  private albumDto(record: AlbumWithImages) { return { id: record.Id, albumName: record.AlbumName, description: record.Description, coverImage: record.CoverImage, albumDate: record.AlbumDate, status: contentStatusLabel(record.Status), statusLabel: contentStatusLabel(record.Status), imageCount: record.GalleryImages.length, createdAt: record.CreatedAt, updatedAt: record.UpdatedAt, createdBy: record.CreatedBy, images: record.GalleryImages.map((image) => this.imageDto(image)) }; }
  private imageDto(record: GalleryImages) { return { id: record.Id, albumId: record.AlbumId, imageUrl: record.ImageUrl, caption: record.Caption, sortOrder: record.SortOrder, status: contentStatusLabel(record.Status), statusLabel: contentStatusLabel(record.Status), createdAt: record.CreatedAt }; }
}
