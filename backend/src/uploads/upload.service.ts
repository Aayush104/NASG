import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { failure } from '../common/api-response.js';

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

@Injectable()
export class UploadService {
  readonly directory: string;
  constructor(config: ConfigService) {
    this.directory = resolve(process.cwd(), config.get('UPLOAD_DIRECTORY') ?? 'storage/uploads');
  }

  async save(file: Express.Multer.File | undefined, kind: string) {
    if (!file?.buffer?.length) throw new BadRequestException(failure('No file provided.'));
    const document = kind.toLowerCase() === 'document';
    if (!document && kind.toLowerCase() !== 'image') throw new BadRequestException(failure('Upload kind must be image or document.'));
    const maxBytes = document ? 20 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) throw new BadRequestException(failure(`File exceeds the ${maxBytes / 1024 / 1024} MB limit.`));
    const extension = extname(file.originalname).toLowerCase();
    const allowed = document ? DOCUMENT_EXTENSIONS : IMAGE_EXTENSIONS;
    if (!allowed.has(extension)) throw new BadRequestException(failure(document ? 'Only PDF, DOC, and DOCX documents are allowed.' : 'Only JPG, PNG, GIF, and WEBP images are allowed.'));
    if (!document && !IMAGE_TYPES.has(file.mimetype)) throw new BadRequestException(failure('The uploaded file is not a supported image.'));
    const fileName = `${randomBytes(16).toString('hex')}${extension}`;
    await mkdir(this.directory, { recursive: true });
    await writeFile(resolve(this.directory, fileName), file.buffer, { flag: 'wx' });
    return { url: `/uploads/${fileName}`, fileName, contentType: file.mimetype, size: file.size };
  }
}
