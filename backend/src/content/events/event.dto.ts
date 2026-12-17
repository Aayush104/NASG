import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUrl, Matches, MaxLength, ValidateIf } from 'class-validator';

export class EventDto {
  @IsString() @IsNotEmpty() @MaxLength(300)
  eventTitle!: string;

  @IsOptional() @IsString() @MaxLength(500)
  shortDescription?: string | null;

  @IsString() @IsNotEmpty()
  fullContent!: string;

  @IsOptional() @IsString()
  description?: string | null;

  @IsDateString()
  eventDate!: string;

  @IsOptional() @Matches(/^\d{2}:\d{2}(?::\d{2})?$/)
  eventTime?: string | null;

  @IsString() @IsNotEmpty() @MaxLength(300)
  location!: string;

  @IsString() @IsNotEmpty() @MaxLength(150)
  organizer!: string;

  @IsOptional() @IsString() @MaxLength(2048)
  image?: string | null;

  @ValidateIf((_object, value) => value !== undefined && value !== null && value !== '')
  @IsUrl({ require_protocol: true }) @MaxLength(2048)
  registrationLink?: string | null;
}
