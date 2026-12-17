import { IsDateString, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class BlogDto {
  @IsString() @IsNotEmpty() @MaxLength(300)
  title!: string;

  @IsOptional() @IsString() @MaxLength(300)
  slug?: string;

  @IsOptional() @IsString() @MaxLength(2048)
  featuredImage?: string | null;

  @IsString() @IsNotEmpty() @MaxLength(150)
  author!: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  category!: string;

  @IsOptional() @IsString() @MaxLength(500)
  tags?: string | null;

  @IsString() @IsNotEmpty()
  content!: string;

  @IsOptional() @IsString() @MaxLength(200)
  seoTitle?: string | null;

  @IsOptional() @IsString() @MaxLength(500)
  seoDescription?: string | null;

  @IsOptional() @IsDateString()
  publishDate?: string | null;
}
