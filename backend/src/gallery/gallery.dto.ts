import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min, ValidateIf, ValidateNested } from 'class-validator';

const uploadPattern = /^\/uploads\/[A-Za-z0-9][A-Za-z0-9._-]*$/;

export class AlbumImageDto {
  @IsString() @IsNotEmpty() @Matches(uploadPattern) @MaxLength(2048)
  imageUrl!: string;

  @IsOptional() @IsString() @MaxLength(500)
  caption?: string | null;
}

export class AlbumDto {
  @IsString() @IsNotEmpty() @MaxLength(200)
  albumName!: string;

  @IsOptional() @IsString() @MaxLength(1000)
  description?: string | null;

  @ValidateIf((_object, value) => value !== undefined && value !== null && value !== '')
  @IsString() @Matches(uploadPattern) @MaxLength(2048)
  coverImage?: string | null;

  @IsDateString()
  albumDate!: string;

  @IsOptional() @IsArray() @ArrayMaxSize(100) @ValidateNested({ each: true }) @Type(() => AlbumImageDto)
  images: AlbumImageDto[] = [];
}

export class GalleryImageDto extends AlbumImageDto {
  @IsInt() @Min(1)
  albumId!: number;

  @IsOptional() @IsInt() @Min(0)
  sortOrder = 0;
}

export class ReorderItemDto {
  @IsInt() @Min(1)
  imageId!: number;

  @IsInt() @Min(0)
  sortOrder!: number;
}

export class ReorderImagesDto {
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => ReorderItemDto)
  items!: ReorderItemDto[];
}
