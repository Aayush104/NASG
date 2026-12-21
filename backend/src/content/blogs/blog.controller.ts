import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { EditorialRecordsGuard } from '../../auth/jwt-auth.guard.js';
import { failure, success, successMessage } from '../../common/api-response.js';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { ContentStatus, parseContentStatus } from '../../common/enums.js';
import { PaginationQueryDto } from '../../common/pagination.dto.js';
import type { RequestUser } from '../../common/request-user.js';
import { BlogDto } from './blog.dto.js';
import { BlogService } from './blog.service.js';

@Controller('api/blogs')
@UseGuards(EditorialRecordsGuard)
export class BlogController {
  constructor(private readonly service: BlogService) {}
  @Get() async all(@Query() query: PaginationQueryDto) { return success(await this.service.getAll(query)); }
  @Get('generate-slug') async slug(@Query('title') title = '') { return success(await this.service.generateUniqueSlug(title)); }
  @Get('by-slug/:slug') async bySlug(@Param('slug') slug: string) { const item = await this.service.getBySlug(slug); if (!item) throw new NotFoundException(failure('Blog not found.')); return success(item); }
  @Get(':id') async one(@Param('id', ParseIntPipe) id: number) { const item = await this.service.getById(id); if (!item) throw new NotFoundException(failure('Blog not found.')); return success(item); }
  @Post() async create(@Body() dto: BlogDto, @CurrentUser() user?: RequestUser) { return success(await this.service.create(dto, user?.username), 'Blog created successfully.'); }
  @Put(':id') async update(@Param('id', ParseIntPipe) id: number, @Body() dto: BlogDto, @CurrentUser() user?: RequestUser) { const item = await this.service.update(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Blog not found.')); return success(item, 'Blog updated successfully.'); }
  @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.softDelete(id, user?.username)) throw new NotFoundException(failure('Blog not found.')); return successMessage('Blog deleted.'); }
  @Patch(':id/status') async status(@Param('id', ParseIntPipe) id: number, @Query('status') value: string, @CurrentUser() user?: RequestUser) { const status = parseContentStatus(value); if (status === undefined) throw new BadRequestException(failure('Status must be Draft, Published, or Archived.')); return this.set(id, status, `Status changed to ${ContentStatus[status]}.`, user); }
  @Patch(':id/publish') publish(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Published, 'Blog published.', user); }
  @Patch(':id/archive') archive(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Archived, 'Blog archived.', user); }
  private async set(id: number, status: ContentStatus, message: string, user?: RequestUser) { if (!await this.service.changeStatus(id, status, user?.username)) throw new NotFoundException(failure('Blog not found.')); return successMessage(message); }
}
