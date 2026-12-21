import { Controller, HttpCode, HttpStatus, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../common/roles.decorator.js';
import { UploadService } from './upload.service.js';

@Controller('api/upload')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('Admin', 'Editor')
export class UploadController {
  constructor(private readonly service: UploadService) {}
  @Post()
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 20 * 1024 * 1024, files: 1 } }))
  upload(@UploadedFile() file: Express.Multer.File | undefined, @Query('kind') kind = 'image') {
    return this.service.save(file, kind);
  }
}
