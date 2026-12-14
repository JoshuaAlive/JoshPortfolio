import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  headline!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(320)
  shortBio!: string;

  @IsString()
  @IsNotEmpty()
  bio!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string | null;

  @IsOptional()
  @IsEmail()
  email?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string | null;

  @IsOptional()
  @IsUrl({ require_tld: false })
  avatarUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  availabilityStatus?: string | null;

  @IsBoolean()
  isPublic!: boolean;
}

export class CreateSocialLinkDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  platform!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  label!: string;

  @IsUrl({ require_tld: false })
  url!: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  icon?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder = 0;

  @IsBoolean()
  isVisible = true;
}

export class UpdateSocialLinkDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  platform?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  label?: string;

  @IsOptional()
  @IsUrl({ require_tld: false })
  url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  icon?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;
}
