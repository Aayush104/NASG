import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class NewsDto {
  @IsString() @IsNotEmpty() @MaxLength(300)
  title!: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  category!: string;

  @IsString() @IsNotEmpty() @MaxLength(500)
  shortDescription!: string;

  @IsString() @IsNotEmpty()
  fullContent!: string;

  @IsOptional() @IsString() @MaxLength(2048)
  featuredImage?: string | null;

  @IsOptional() @IsString() @MaxLength(500)
  tags?: string | null;

  @IsOptional() @IsDateString()
  publishDate?: string | null;
}
