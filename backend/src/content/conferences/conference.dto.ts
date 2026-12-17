import { IsBoolean, IsDateString, IsNotEmpty, IsOptional, IsString, IsUrl, Matches, MaxLength, ValidateIf } from 'class-validator';

export class ConferenceDto {
  @IsString() @IsNotEmpty() @MaxLength(300)
  conferenceName!: string;

  @IsString() @IsNotEmpty() @MaxLength(300)
  theme!: string;

  @IsString() @IsNotEmpty() @MaxLength(2000)
  description!: string;

  @IsDateString()
  conferenceDate!: string;

  @IsOptional() @Matches(/^\d{2}:\d{2}(?::\d{2})?$/)
  conferenceTime?: string | null;

  @IsString() @IsNotEmpty() @MaxLength(300)
  venue!: string;

  @IsString() @IsNotEmpty() @MaxLength(150)
  organizer!: string;

  @IsOptional() @IsString() @MaxLength(1000)
  speakers?: string | null;

  @IsOptional() @IsString() @MaxLength(2048)
  image?: string | null;

  @IsOptional() @Matches(/^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/) @MaxLength(2048)
  brochureUrl?: string | null;

  @ValidateIf((_object, value) => value !== undefined && value !== null && value !== '')
  @IsUrl({ require_protocol: true }) @MaxLength(2048)
  registrationLink?: string | null;

  @IsOptional() @IsBoolean()
  isRegistrationOpen = false;
}
