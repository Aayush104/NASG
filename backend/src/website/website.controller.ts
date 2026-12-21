import { BadRequestException, Body, Controller, Get, Header, HttpCode, NotFoundException, Param, ParseIntPipe, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { success, successMessage } from '../common/api-response.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import type { RequestUser } from '../common/request-user.js';
import { Roles } from '../common/roles.decorator.js';
import { WebsiteService } from './website.service.js';
import { isSectionKey } from './website-content.js';

const trim = ({ value }: { value: unknown }) => typeof value === 'string' ? value.trim() : value;

class WebsiteEnquiryDto {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(100) firstName!: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(100) lastName!: string;
  @Transform(trim) @IsEmail() @MaxLength(254) email!: string;
  @Transform(trim) @IsOptional() @IsString() @MaxLength(50) phone?: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(5000) message!: string;
  @IsOptional() @IsString() @MaxLength(250) website?: string;
}

@Controller('api/website')
export class WebsiteController {
  constructor(private readonly service: WebsiteService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async published() {
    return success(await this.service.published());
  }

  @Post('enquiries')
  @HttpCode(202)
  async send(@Body() dto: WebsiteEnquiryDto) {
    if (!dto.website) await this.service.saveEnquiry(dto);
    return successMessage('Enquiry received.');
  }

  @Get('editor')
  @Header('Cache-Control', 'no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async editor() {
    return success(await this.service.editor());
  }

  @Put('sections/:key')
  @Header('Cache-Control', 'no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async publish(@Param('key') key: string, @Body() body: unknown, @CurrentUser() user: RequestUser) {
    if (!isSectionKey(key)) throw new NotFoundException('Website section not found.');
    if (!body || typeof body !== 'object' || !('revision' in body) ||
        typeof body.revision !== 'number' || !Number.isInteger(body.revision) ||
        body.revision < 0 || body.revision >= 2147483647 || !('content' in body)) {
      throw new BadRequestException('A valid revision and section are required.');
    }
    return success(await this.service.publish(key, body.revision, body.content, user.username), 'Website section published.');
  }

  @Get('enquiries')
  @Header('Cache-Control', 'no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async enquiries() {
    return success(await this.service.enquiries());
  }

  @Patch('enquiries/:id/read')
  @Header('Cache-Control', 'no-store')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('Admin', 'Editor')
  async read(@Param('id', ParseIntPipe) id: number) {
    await this.service.markRead(id);
    return successMessage('Enquiry marked as read.');
  }
}
