import { IsDateString, IsOptional, IsString, IsUrl, Matches, MaxLength } from 'class-validator';

export class OptionalUploadedImageDto {
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  image?: string;
}

export function IsOptionalUrl() {
  return function (target: object, propertyKey: string): void {
    IsOptional()(target, propertyKey);
    IsString()(target, propertyKey);
    IsUrl({ require_protocol: true })(target, propertyKey);
    MaxLength(2048)(target, propertyKey);
  };
}

export function IsOptionalDate() {
  return function (target: object, propertyKey: string): void {
    IsOptional()(target, propertyKey);
    IsDateString()(target, propertyKey);
  };
}

export function IsUploadedFile() {
  return Matches(/^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/, {
    message: '$property must reference an uploaded file.',
  });
}
