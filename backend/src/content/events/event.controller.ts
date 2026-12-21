import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { EditorialRecordsGuard } from '../../auth/jwt-auth.guard.js';
import { failure, success, successMessage } from '../../common/api-response.js';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { ContentStatus, parseContentStatus } from '../../common/enums.js';
import { PaginationQueryDto } from '../../common/pagination.dto.js';
import type { RequestUser } from '../../common/request-user.js';
import { EventDto } from './event.dto.js';
import { EventService } from './event.service.js';

@Controller('api/events')
@UseGuards(EditorialRecordsGuard)
export class EventController {
  constructor(private readonly service: EventService) {}
  @Get() async all(@Query() query: PaginationQueryDto) { return success(await this.service.getAll(query)); }
  @Get('upcoming') async upcoming() { return success(await this.service.upcoming()); }
  @Get('past') async past() { return success(await this.service.past()); }
  @Get(':id') async one(@Param('id', ParseIntPipe) id: number) { const item = await this.service.getById(id); if (!item) throw new NotFoundException(failure('Event not found.')); return success(item); }
  @Post() async create(@Body() dto: EventDto, @CurrentUser() user?: RequestUser) { return success(await this.service.create(dto, user?.username), 'Event created successfully.'); }
  @Put(':id') async update(@Param('id', ParseIntPipe) id: number, @Body() dto: EventDto, @CurrentUser() user?: RequestUser) { const item = await this.service.update(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Event not found.')); return success(item, 'Event updated successfully.'); }
  @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.softDelete(id, user?.username)) throw new NotFoundException(failure('Event not found.')); return successMessage('Event deleted successfully.'); }
  @Patch(':id/status') async status(@Param('id', ParseIntPipe) id: number, @Query('status') value: string, @CurrentUser() user?: RequestUser) { const status = parseContentStatus(value); if (status === undefined) throw new BadRequestException(failure('Status must be Draft, Published, or Archived.')); return this.set(id, status, `Status changed to ${ContentStatus[status]}.`, user); }
  @Patch(':id/publish') publish(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Published, 'Event published.', user); }
  @Patch(':id/archive') archive(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Archived, 'Event archived.', user); }
  private async set(id: number, status: ContentStatus, message: string, user?: RequestUser) { if (!await this.service.changeStatus(id, status, user?.username)) throw new NotFoundException(failure('Event not found.')); return successMessage(message); }
}
