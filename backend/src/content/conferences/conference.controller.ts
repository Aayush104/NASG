import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { EditorialRecordsGuard } from '../../auth/jwt-auth.guard.js';
import { failure, success, successMessage } from '../../common/api-response.js';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { ContentStatus, parseContentStatus } from '../../common/enums.js';
import { PaginationQueryDto } from '../../common/pagination.dto.js';
import type { RequestUser } from '../../common/request-user.js';
import { ConferenceDto } from './conference.dto.js';
import { ConferenceService } from './conference.service.js';

@Controller('api/conferences')
@UseGuards(EditorialRecordsGuard)
export class ConferenceController {
  constructor(private readonly service: ConferenceService) {}
  @Get() async all(@Query() query: PaginationQueryDto) { return success(await this.service.getAll(query)); }
  @Get(':id') async one(@Param('id', ParseIntPipe) id: number) { const item = await this.service.getById(id); if (!item) throw new NotFoundException(failure('Conference not found.')); return success(item); }
  @Post() async create(@Body() dto: ConferenceDto, @CurrentUser() user?: RequestUser) { return success(await this.service.create(dto, user?.username), 'Conference created.'); }
  @Put(':id') async update(@Param('id', ParseIntPipe) id: number, @Body() dto: ConferenceDto, @CurrentUser() user?: RequestUser) { const item = await this.service.update(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Conference not found.')); return success(item, 'Conference updated.'); }
  @Delete(':id') async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.softDelete(id, user?.username)) throw new NotFoundException(failure('Conference not found.')); return successMessage('Conference deleted.'); }
  @Patch(':id/status') async status(@Param('id', ParseIntPipe) id: number, @Query('status') value: string, @CurrentUser() user?: RequestUser) { const status = parseContentStatus(value); if (status === undefined) throw new BadRequestException(failure('Status must be Draft, Published, or Archived.')); return this.set(id, status, `Status changed to ${ContentStatus[status]}.`, user); }
  @Patch(':id/publish') publish(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Published, 'Conference published.', user); }
  @Patch(':id/archive') archive(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.set(id, ContentStatus.Archived, 'Conference archived.', user); }
  @Patch(':id/registration') async registration(@Param('id', ParseIntPipe) id: number, @Query('isOpen', ParseBoolPipe) isOpen: boolean, @CurrentUser() user?: RequestUser) { if (!await this.service.toggleRegistration(id, isOpen, user?.username)) throw new NotFoundException(failure('Conference not found.')); return successMessage(`Registration ${isOpen ? 'opened' : 'closed'}.`); }
  private async set(id: number, status: ContentStatus, message: string, user?: RequestUser) { if (!await this.service.changeStatus(id, status, user?.username)) throw new NotFoundException(failure('Conference not found.')); return successMessage(message); }
}
