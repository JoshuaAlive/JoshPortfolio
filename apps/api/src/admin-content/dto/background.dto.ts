import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';

export class UpsertExperienceDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  company!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  role!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  employmentType?: string | null;

  @IsDateString()
  startDate!: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsBoolean()
  isCurrent = false;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  responsibilities?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  achievements?: string[];

  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder = 0;

  @IsBoolean()
  isVisible = true;
}

export class UpsertEducationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  institution!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  qualification!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  fieldOfStudy?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string | null;

  @IsDateString()
  startDate!: string;

  @IsOptional()
  @IsDateString()
  endDate?: string | null;

  @IsBoolean()
  isCurrent = false;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  grade?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder = 0;

  @IsBoolean()
  isVisible = true;
}

export class UpsertCertificationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  name!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  issuer!: string;

  @IsDateString()
  issueDate!: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  credentialId?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  credentialUrl?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  fileUrl?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder = 0;

  @IsBoolean()
  isVisible = true;
}

export class UpsertRecommendationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  authorName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  authorRole?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  company?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  relationship?: string | null;

  @IsOptional()
  @IsString()
  content?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  authorUrl?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  fileUrl?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder = 0;

  @IsBoolean()
  isVisible = true;
}
