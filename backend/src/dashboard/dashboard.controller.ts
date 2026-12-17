import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { success } from '../common/api-response.js';
import { DashboardService } from './dashboard.service.js';

@Controller('api/dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(private readonly service: DashboardService) {}
  @Get() async get() { return success(await this.service.get()); }
}
