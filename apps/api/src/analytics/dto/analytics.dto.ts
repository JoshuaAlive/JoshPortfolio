import { AnalyticsEventType } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class RecordAnalyticsEventDto {
  @IsEnum(AnalyticsEventType)
  eventType!: AnalyticsEventType;

  @IsString()
  @Matches(/^\//, { message: 'path must start with /' })
  @MaxLength(200)
  path!: string;

  @IsOptional()
  @IsString()
  @MaxLength(140)
  projectSlug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  projectId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  resumeId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  referrer?: string;
}

export class AnalyticsSummaryQueryDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
