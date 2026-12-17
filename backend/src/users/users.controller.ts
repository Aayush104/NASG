import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { failure, success, successMessage } from '../common/api-response.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import { PaginationQueryDto } from '../common/pagination.dto.js';
import type { RequestUser } from '../common/request-user.js';
import { Roles } from '../common/roles.decorator.js';
import { CreateUserDto, UpdateUserDto } from './user.dto.js';
import { UsersService } from './users.service.js';

@Controller('api/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin')
export class UsersController {
  constructor(private readonly service: UsersService) {}
  @Get() async all(@Query() query: PaginationQueryDto, @Query('status') status?: string) { return success(await this.service.all(query, status)); }
  @Get('roles') async roles() { return success(await this.service.roles()); }
  @Get(':id') async one(@Param('id') id: string) { const item = await this.service.byId(id); if (!item) throw new NotFoundException(failure('User not found.')); return success(item); }
  @Post() async create(@Body() dto: CreateUserDto, @CurrentUser() user: RequestUser) { if (!await this.service.roleExists(dto.role)) throw new BadRequestException(failure('Select a valid role.')); const item = await this.service.create(dto, user.username); if (!item) throw new BadRequestException(failure('User could not be created.')); return success(item, 'User created.'); }
  @Put(':id') async update(@Param('id') id: string, @Body() dto: UpdateUserDto, @CurrentUser() user: RequestUser) { if (!await this.service.roleExists(dto.role)) throw new BadRequestException(failure('Select a valid role.')); const item = await this.service.update(id, dto, user.username); if (!item) throw new NotFoundException(failure('User not found.')); return success(item, 'User updated.'); }
  @Patch(':id/status') async status(@Param('id') id: string, @Query('active') value: string, @CurrentUser() user: RequestUser) { const active = value === 'true' ? true : value === 'false' ? false : undefined; if (active === undefined) throw new BadRequestException(failure('Active must be true or false.')); if (id === user.sub && !active) throw new BadRequestException(failure('You cannot deactivate your own account.')); if (!await this.service.changeStatus(id, active, user.username)) throw new NotFoundException(failure('User not found.')); return successMessage(`User ${active ? 'activated' : 'deactivated'}.`); }
  @Delete(':id') deactivate(@Param('id') id: string, @CurrentUser() user: RequestUser) { if (id === user.sub) throw new BadRequestException(failure('You cannot deactivate your own account.')); return this.deactivateOther(id, user); }
  private async deactivateOther(id: string, user: RequestUser) { if (!await this.service.changeStatus(id, false, user.username)) throw new NotFoundException(failure('User not found.')); return successMessage('User deactivated.'); }
}
