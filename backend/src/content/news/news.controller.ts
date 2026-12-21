import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/current-user.decorator.js';
import type { RequestUser } from '../../common/request-user.js';
import { failure, success, successMessage } from '../../common/api-response.js';
import { parseContentStatus, ContentStatus } from '../../common/enums.js';
import { PaginationQueryDto } from '../../common/pagination.dto.js';
import { EditorialRecordsGuard } from '../../auth/jwt-auth.guard.js';
import { NewsDto } from './news.dto.js';
import { NewsService } from './news.service.js';

@Controller('api/news')
@UseGuards(EditorialRecordsGuard)
export class NewsController {
  constructor(private readonly service: NewsService) {}

  @Get() async getAll(@Query() query: PaginationQueryDto) { return success(await this.service.getAll(query)); }

  @Get(':id') async getOne(@Param('id', ParseIntPipe) id: number) {
    const item = await this.service.getById(id);
    if (!item) throw new NotFoundException(failure('News not found.'));
    return success(item);
  }

  @Post() async create(@Body() dto: NewsDto, @CurrentUser() user?: RequestUser) {
    return success(await this.service.create(dto, user?.username), 'News created successfully.');
  }

  @Put(':id') async update(@Param('id', ParseIntPipe) id: number, @Body() dto: NewsDto, @CurrentUser() user?: RequestUser) {
    const item = await this.service.update(id, dto, user?.username);
    if (!item) throw new NotFoundException(failure('News not found.'));
    return success(item, 'News updated successfully.');
  }

  @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) {
    if (!await this.service.softDelete(id, user?.username)) throw new NotFoundException(failure('News not found.'));
    return successMessage('News deleted successfully.');
  }

  @Patch(':id/status') async status(@Param('id', ParseIntPipe) id: number, @Query('status') value: string, @CurrentUser() user?: RequestUser) {
    const status = parseContentStatus(value);
    if (status === undefined) throw new BadRequestException(failure('Status must be Draft, Published, or Archived.'));
    if (!await this.service.changeStatus(id, status, user?.username)) throw new NotFoundException(failure('News not found.'));
    return successMessage(`Status changed to ${ContentStatus[status]}.`);
  }

  @Patch(':id/publish') publish(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.setKnownStatus(id, ContentStatus.Published, 'News published successfully.', user); }
  @Patch(':id/archive') archive(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.setKnownStatus(id, ContentStatus.Archived, 'News archived successfully.', user); }

  private async setKnownStatus(id: number, status: ContentStatus, message: string, user?: RequestUser) {
    if (!await this.service.changeStatus(id, status, user?.username)) throw new NotFoundException(failure('News not found.'));
    return successMessage(message);
  }
}
