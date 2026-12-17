import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsEmail, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, MaxLength, Min, ValidateNested } from 'class-validator';

const emptyToNull = ({ value }: { value: unknown }) => value === '' ? null : value;
const optionalNumber = ({ value }: { value: unknown }) => value === '' || value === null || value === undefined ? null : Number(value);

export class AddressDetailsDto {
  @IsOptional() @IsString() organization?: string;
  @IsOptional() @IsString() department?: string;
  @IsOptional() @IsString() designation?: string;
  @IsOptional() @IsString() houseNumber?: string;
  @IsOptional() @IsString() streetAddress?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() stateOrZone?: string;
  @IsOptional() @IsString() postalCode?: string;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() fax?: string;
  @IsOptional() @Transform(emptyToNull) @IsEmail() email?: string | null;
}

export class QualificationDto {
  @IsString() level = '';
  @IsOptional() @IsString() institution?: string;
  @IsOptional() @IsString() degree?: string;
  @Transform(emptyToNull) @IsOptional() @IsDateString() dateAwarded?: string | null;
}

export class ProfessionalRegistrationDto {
  @IsString() organization = '';
  @IsOptional() @IsString() registrationNumber?: string;
  @Transform(emptyToNull) @IsOptional() @IsDateString() registrationDate?: string | null;
}

export class WorkExperienceDto {
  @IsOptional() @IsString() institutionOrPosition?: string;
  @Transform(emptyToNull) @IsOptional() @IsDateString() date?: string | null;
}

export class SupportingDocumentsDto {
  @IsBoolean() applicationForm = false;
  @IsBoolean() medicalLicense = false;
  @IsBoolean() cvOrResume = false;
  @IsOptional() @IsString() nmcNumber?: string;
  @IsOptional() @IsString() nmaNumber?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() stateOrZone?: string;
  @IsOptional() @IsString() country?: string;
  @IsOptional() @IsString() phone?: string;
  @Transform(emptyToNull) @IsOptional() @IsEmail() email?: string | null;
}

export class RecommenderDto {
  @IsOptional() @IsString() name?: string;
  @Transform(optionalNumber) @IsOptional() @IsInt() @Min(0) yearsKnown?: number | null;
  @IsOptional() @IsString() membershipNumber?: string;
}

export class MemberApplicationDto {
  @IsString() preferredMailingAddress = 'Professional';
  @ValidateNested() @Type(() => AddressDetailsDto) professionalAddress = new AddressDetailsDto();
  @ValidateNested() @Type(() => AddressDetailsDto) residenceAddress = new AddressDetailsDto();
  @IsArray() @ValidateNested({ each: true }) @Type(() => QualificationDto) education: QualificationDto[] = [];
  @IsArray() @ValidateNested({ each: true }) @Type(() => ProfessionalRegistrationDto) professionalRegistrations: ProfessionalRegistrationDto[] = [];
  @IsArray() @ValidateNested({ each: true }) @Type(() => WorkExperienceDto) workExperience: WorkExperienceDto[] = [];
  @ValidateNested() @Type(() => SupportingDocumentsDto) supportingDocuments = new SupportingDocumentsDto();
  @ValidateNested() @Type(() => RecommenderDto) recommender = new RecommenderDto();
  @IsBoolean() certified = false;
}

export class MembershipTypeDto {
  @IsString() @IsNotEmpty() @MaxLength(200)
  typeName!: string;
  @IsOptional() @IsString() @MaxLength(1000)
  description?: string | null;
  @IsOptional() @IsNumber() @Min(0)
  annualFee?: number | null;
  @IsOptional() @IsBoolean()
  isActive = true;
}

export class MemberDto {
  @IsString() @IsNotEmpty() @MaxLength(100)
  firstName!: string;
  @IsOptional() @IsString() @MaxLength(100)
  middleName?: string | null;
  @IsString() @IsNotEmpty() @MaxLength(100)
  lastName!: string;
  @IsEmail() @MaxLength(256)
  email!: string;
  @Transform(emptyToNull) @IsOptional() @IsDateString()
  applicationDate?: string | null;
  @IsOptional() @IsString()
  phone?: string | null;
  @IsOptional() @IsString()
  address?: string | null;
  @Type(() => Number) @IsInt() @Min(1)
  membershipTypeId!: number;
  @IsOptional() @IsString() @MaxLength(2048)
  documentUrl?: string | null;
  @IsString() @IsNotEmpty() @MaxLength(500)
  @Matches(/^\/uploads\/[a-f0-9]{32}\.(jpg|jpeg|png|gif|webp)$/i, { message: 'Upload a valid payment voucher image.' })
  paymentVoucherUrl!: string;
  @ValidateNested() @Type(() => MemberApplicationDto)
  application = new MemberApplicationDto();
}

export class ReviewMemberDto {
  @IsBoolean() isApproved!: boolean;
  @IsOptional() @IsString() rejectionReason?: string | null;
  @IsOptional() @IsString() reviewedBy?: string;
}
