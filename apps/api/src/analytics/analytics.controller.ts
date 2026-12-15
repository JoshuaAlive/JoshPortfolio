import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { AnalyticsService } from './analytics.service';
import { AnalyticsSummaryQueryDto, RecordAnalyticsEventDto } from './dto/analytics.dto';

function detectDeviceType(userAgent?: string): 'desktop' | 'mobile' | 'tablet' {
  const ua = (userAgent ?? '').toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobi|android|iphone/.test(ua)) return 'mobile';
  return 'desktop';
}

@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('public/analytics/events')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  recordEvent(@Body() dto: RecordAnalyticsEventDto, @Req() req: Request) {
    return this.analyticsService.recordEvent(dto, detectDeviceType(req.headers['user-agent']));
  }

  @Get('admin/analytics/summary')
  @UseGuards(AdminAuthGuard)
  getSummary(@Query() query: AnalyticsSummaryQueryDto) {
    return this.analyticsService.getAdminSummary(query);
  }
}
