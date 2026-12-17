import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { AnnouncementPriority } from '../../common/enums.js';

export class AnnouncementDto {
  @IsString() @IsNotEmpty() @MaxLength(300)
  title!: string;

  @IsString() @IsNotEmpty() @MaxLength(2000)
  description!: string;

  @IsDateString()
  announcementDate!: string;

  @IsEnum(AnnouncementPriority)
  priority: AnnouncementPriority | 'Normal' | 'Important' | 'Urgent' = 'Normal';

  @IsOptional() @Matches(/^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/) @MaxLength(2048)
  attachmentUrl?: string | null;

  @IsOptional() @IsDateString()
  startDate?: string | null;

  @IsOptional() @IsDateString()
  endDate?: string | null;
}
