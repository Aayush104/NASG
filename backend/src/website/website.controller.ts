import { Body, Controller, Get, Header, Param, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsInt, IsObject, Max, Min } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { success } from '../common/api-response.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import type { RequestUser } from '../common/request-user.js';
import { Roles } from '../common/roles.decorator.js';
import { WebsiteService } from './website.service.js';

class DraftDto {
  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  @Max(2147483646)
  revision!: number;

  @ApiProperty({ type: Object, description: 'Page fields, hidden group keys and additional sections.' })
  @IsObject()
  content!: object;
}

class RevisionDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  @Max(2147483646)
  revision!: number;
}

class RestoreDto extends RevisionDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  @Max(2147483646)
  fromRevision!: number;
}

@ApiTags('Website pages')
@Controller('api/website')
export class WebsiteController {
  constructor(private readonly service: WebsiteService) {}

  @Get('public/:key')
  @Header('Cache-Control', 'no-store')
  async public(@Param('key') key: string) {
    return success(await this.service.publicPages(key));
  }

  @Get()
  @ApiBearerAuth()
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async list() {
    return success(await this.service.list());
  }

  @Get(':key')
  @ApiBearerAuth()
  @Header('Cache-Control', 'private, no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async get(@Param('key') key: string) {
    return success(await this.service.get(key));
  }

  @Put(':key')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async save(@Param('key') key: string, @Body() dto: DraftDto, @CurrentUser() user: RequestUser) {
    return success(await this.service.save(key, dto.revision, dto.content, user.username));
  }

  @Post(':key/restore')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async restore(@Param('key') key: string, @Body() dto: RestoreDto, @CurrentUser() user: RequestUser) {
    return success(await this.service.restore(key, dto.revision, dto.fromRevision, user.username));
  }

  @Post(':key/publish')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin')
  async publish(@Param('key') key: string, @Body() dto: RevisionDto, @CurrentUser() user: RequestUser) {
    return success(await this.service.publish(key, dto.revision, user.username));
  }
}
