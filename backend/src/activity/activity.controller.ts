import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { success } from '../common/api-response.js';
import { PaginationQueryDto } from '../common/pagination.dto.js';
import { Roles } from '../common/roles.decorator.js';
import { ActivityService } from './activity.service.js';

@Controller('api/activity')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin')
export class ActivityController {
  constructor(private readonly service: ActivityService) {}
  @Get() async all(@Query() query: PaginationQueryDto) { return success(await this.service.all(query)); }
}
