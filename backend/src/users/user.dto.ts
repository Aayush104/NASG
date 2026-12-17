import { IsBoolean, IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString() @IsNotEmpty() @MaxLength(150)
  fullName!: string;
  @IsEmail()
  email!: string;
  @IsOptional() @IsString()
  phoneNumber?: string | null;
  @IsOptional() @IsString() @MaxLength(300)
  address?: string | null;
  @IsString() @IsIn(['Admin', 'Editor', 'Viewer'])
  role = 'Editor';
  @IsString() @MinLength(8) @Matches(/[a-z]/, { message: 'Password must include a lowercase letter.' }) @Matches(/\d/, { message: 'Password must include a digit.' }) @Matches(/[^A-Za-z0-9]/, { message: 'Password must include a special character.' })
  password!: string;
  @IsOptional() @IsBoolean()
  isActive = true;
}

export class UpdateUserDto {
  @IsString() @IsNotEmpty() @MaxLength(150)
  fullName!: string;
  @IsEmail()
  email!: string;
  @IsOptional() @IsString()
  phoneNumber?: string | null;
  @IsOptional() @IsString() @MaxLength(300)
  address?: string | null;
  @IsString() @IsIn(['Admin', 'Editor', 'Viewer'])
  role = 'Editor';
  @IsOptional() @IsBoolean()
  isActive = true;
}
