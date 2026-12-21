import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { failure, success, successMessage } from '../common/api-response.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import { PaginationQueryDto } from '../common/pagination.dto.js';
import type { RequestUser } from '../common/request-user.js';
import { MemberDto, MembershipTypeDto, ReviewMemberDto } from './membership.dto.js';
import { MembershipService } from './membership.service.js';

@Controller('api/membership')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin', 'Editor')
export class MembershipController {
  constructor(private readonly service: MembershipService) {}
  @Get('types') async types() { return success(await this.service.types()); }
  @Get('types/:id') async type(@Param('id', ParseIntPipe) id: number) { const item = await this.service.typeById(id); if (!item) throw new NotFoundException(failure('Type not found.')); return success(item); }
  @Post('types') async createType(@Body() dto: MembershipTypeDto, @CurrentUser() user?: RequestUser) { return success(await this.service.createType(dto, user?.username), 'Membership type created.'); }
  @Put('types/:id') async updateType(@Param('id', ParseIntPipe) id: number, @Body() dto: MembershipTypeDto, @CurrentUser() user?: RequestUser) { const item = await this.service.updateType(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Type not found.')); return success(item, 'Type updated.'); }
  @Delete('types/:id') async deleteType(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.deleteType(id, user?.username)) throw new NotFoundException(failure('Type not found.')); return successMessage('Type deleted.'); }
  @Get('members') async members(@Query() query: PaginationQueryDto) { return success(await this.service.members(query)); }
  @Get('members/:id') async member(@Param('id', ParseIntPipe) id: number) { const item = await this.service.memberById(id); if (!item) throw new NotFoundException(failure('Member not found.')); return success(item); }
  @Post('members/register') async register(@Body() dto: MemberDto, @CurrentUser() user?: RequestUser) { await this.ensureType(dto.membershipTypeId); return success(await this.service.register(dto, user?.username), 'Member registered successfully.'); }
  @Put('members/:id') async updateMember(@Param('id', ParseIntPipe) id: number, @Body() dto: MemberDto, @CurrentUser() user?: RequestUser) { await this.ensureType(dto.membershipTypeId); const item = await this.service.updateMember(id, dto, user?.username); if (!item) throw new NotFoundException(failure('Member not found.')); return success(item, 'Member updated.'); }
  @Delete('members/:id') async deleteMember(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { if (!await this.service.deleteMember(id, user?.username)) throw new NotFoundException(failure('Member not found.')); return successMessage('Member deleted.'); }
  @Patch('members/:id/submit') async submit(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.workflow(await this.service.submit(id, user?.username), 'Application submitted.'); }
  @Patch('members/:id/review') async review(@Param('id', ParseIntPipe) id: number, @Body() dto: ReviewMemberDto, @CurrentUser() user?: RequestUser) { return this.workflow(await this.service.review(id, dto, user?.username), dto.isApproved ? 'Member approved.' : 'Member rejected.'); }
  @Patch('members/:id/activate') async activate(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.workflow(await this.service.activate(id, user?.username), 'Membership activated.'); }
  @Patch('members/:id/renew') async renew(@Param('id', ParseIntPipe) id: number, @Query('newEndDate') value: string, @CurrentUser() user?: RequestUser) { const date = new Date(value); if (Number.isNaN(date.valueOf())) throw new BadRequestException(failure('A valid renewal end date is required.')); return this.workflow(await this.service.renew(id, date, user?.username), 'Membership renewed.'); }
  @Patch('members/:id/suspend') async suspend(@Param('id', ParseIntPipe) id: number, @CurrentUser() user?: RequestUser) { return this.workflow(await this.service.suspend(id, user?.username), 'Member suspended.'); }

  private async ensureType(id: number) { if (!await this.service.isSelectableType(id)) throw new BadRequestException(failure('Select Lifetime Member or Associate Member.')); }
  private workflow<T>(item: T | null, message: string) { if (!item) throw new NotFoundException(failure('Member not found.')); return success(item, message); }
}
