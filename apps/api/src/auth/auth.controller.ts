import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import type { AuthenticatedAdmin, AuthenticatedRequest } from './auth.types';
import { CurrentAdmin } from './decorators/current-admin.decorator';
import { ConfirmPasswordResetDto } from './dto/confirm-password-reset.dto';
import { LoginDto } from './dto/login.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { AdminAuthGuard } from './guards/admin-auth.guard';

@Controller('auth')
@UseGuards(ThrottlerGuard)
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async login(
    @Body() dto: LoginDto,
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ admin: AuthenticatedAdmin }> {
    const { admin, rawToken, expiresAt } = await this.authService.login(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });

    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    res.cookie(this.authService.getSessionCookieName(), rawToken, {
      httpOnly: true,
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd,
      path: '/',
      expires: expiresAt,
    });

    return { admin };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ message: string }> {
    const cookieName = this.authService.getSessionCookieName();
    const rawToken = req.cookies?.[cookieName];

    await this.authService.logout(rawToken, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });

    const isProd = this.config.get<string>('NODE_ENV') === 'production';
    res.clearCookie(cookieName, {
      httpOnly: true,
      sameSite: isProd ? 'none' : 'lax',
      secure: isProd,
      path: '/',
    });

    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  getCurrentAdmin(@CurrentAdmin() admin: AuthenticatedAdmin): { admin: AuthenticatedAdmin } {
    return { admin };
  }

  @Post('password-reset/request')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  requestPasswordReset(
    @Body() dto: RequestPasswordResetDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ message: string }> {
    return this.authService.requestPasswordReset(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });
  }

  @Post('password-reset/confirm')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  confirmPasswordReset(
    @Body() dto: ConfirmPasswordResetDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<{ message: string }> {
    return this.authService.confirmPasswordReset(dto, {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
    });
  }
}
