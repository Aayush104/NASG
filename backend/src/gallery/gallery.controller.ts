import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { EditorialRecordsGuard } from '../auth/jwt-auth.guard.js';
import { failure, success, successMessage } from '../common/api-response.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import { ContentStatus, parseContentStatus } from '../common/enums.js';
import { PaginationQueryDto } from '../common/pagination.dto.js';
import type { RequestUser } from '../common/request-user.js';
import { AlbumDto, GalleryImageDto, ReorderImagesDto } from './gallery.dto.js';
import { GalleryService } from './gallery.service.js';

@Controller('api/gallery')
@UseGuards(EditorialRecordsGuard)
export class GalleryController {
  constructor(private readonly service: GalleryService) {}
  @Get('albums') async albums(@Query() query: PaginationQueryDto) { return success(await this.service.getAll(query)); }
  @Get('albums/:id') async album(@Param('id', ParseIntPipe) id: number) { const item = await this.service.getAlbum(id); if (!item) throw new NotFoundException(failure('Album not found.')); return success(item); }
  @Post('albums') async createAlbum(@Body() dto: AlbumDto, @CurrentUser() user?: RequestUser) { return success(await this.service.createAlbum(dto, user?.username), 'Album created.'); }
  @Put('albums/:id') async updateAlbum(@Param('id', ParseIntPipe) id: number, @Body() dto: AlbumDto, @CurrentUser() user?: RequestUser) { const item = await this.service.updateAlbum(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Album not found.')); return success(item, 'Album updated.'); }
  @Delete('albums/:id') async deleteAlbum(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.deleteAlbum(id, user?.username)) throw new NotFoundException(failure('Album not found.')); return successMessage('Album deleted.'); }
  @Patch('albums/:id/publish') async publishAlbum(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.changeAlbumStatus(id, ContentStatus.Published, user?.username)) throw new NotFoundException(failure('Album not found.')); return successMessage('Album published.'); }
  @Patch('albums/:id/status') async albumStatus(@Param('id', ParseIntPipe) id: number, @Query('status') value: string, @CurrentUser() user?: RequestUser) { const status = parseContentStatus(value); if (status === undefined) throw new BadRequestException(failure('Status must be Draft, Published, or Archived.')); if (!await this.service.changeAlbumStatus(id, status, user?.username)) throw new NotFoundException(failure('Album not found.')); return successMessage(`Status changed to ${ContentStatus[status]}.`); }
  @Get('albums/:albumId/images') async images(@Param('albumId', ParseIntPipe) albumId: number) { return success(await this.service.getImages(albumId)); }
  @Get('images/:id') async image(@Param('id', ParseIntPipe) id: number) { const item = await this.service.getImage(id); if (!item) throw new NotFoundException(failure('Image not found.')); return success(item); }
  @Post('images') async addImage(@Body() dto: GalleryImageDto, @CurrentUser() user?: RequestUser) { return success(await this.service.addImage(dto, user?.username), 'Image added.'); }
  @Put('images/:id') async updateImage(@Param('id', ParseIntPipe) id: number, @Body() dto: GalleryImageDto, @CurrentUser() user?: RequestUser) { const item = await this.service.updateImage(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Image not found.')); return success(item, 'Image updated.'); }
  @Delete('images/:id') async deleteImage(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.deleteImage(id, user?.username)) throw new NotFoundException(failure('Image not found.')); return successMessage('Image deleted.'); }
  @Patch('albums/:albumId/reorder') async reorder(@Param('albumId', ParseIntPipe) albumId: number, @Body() dto: ReorderImagesDto, @CurrentUser() user?: RequestUser) { await this.service.reorder(albumId, dto, user?.username); return successMessage('Images reordered.'); }
}
