import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuditService } from '../audit/audit.service';
import { generateOpaqueToken, hashPassword, hashToken, verifyPassword } from '../common/crypto.util';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedAdmin } from './auth.types';
import { ConfirmPasswordResetDto } from './dto/confirm-password-reset.dto';
import { LoginDto } from './dto/login.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';

export interface AuthRequestContext {
  ipAddress?: string | null;
  userAgent?: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  getSessionCookieName(): string {
    return this.config.get<string>('SESSION_COOKIE_NAME') ?? 'josh_admin_session';
  }

  private getSessionTtlMs(): number {
    const hours = Number(this.config.get<string>('SESSION_TTL_HOURS') ?? '24');
    return (Number.isFinite(hours) && hours > 0 ? hours : 24) * 60 * 60 * 1000;
  }

  private getPasswordResetTtlMs(): number {
    const minutes = Number(this.config.get<string>('PASSWORD_RESET_TTL_MINUTES') ?? '30');
    return (Number.isFinite(minutes) && minutes > 0 ? minutes : 30) * 60 * 1000;
  }

  async login(
    dto: LoginDto,
    context: AuthRequestContext,
  ): Promise<{ admin: AuthenticatedAdmin; rawToken: string; expiresAt: Date }> {
    const email = dto.email.trim().toLowerCase();
    const admin = await this.prisma.admin.findUnique({
      where: { email },
    });

    if (!admin || !admin.isActive || !verifyPassword(dto.password, admin.passwordHash)) {
      await this.audit.log({
        adminId: admin?.id ?? null,
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'Admin',
        entityId: admin?.id ?? null,
        metadata: { email },
        ipAddress: context.ipAddress ?? null,
      });
      throw new UnauthorizedException('Invalid email or password');
    }

    const rawToken = generateOpaqueToken(32);
    const expiresAt = new Date(Date.now() + this.getSessionTtlMs());

    const [, updatedAdmin] = await this.prisma.$transaction([
      this.prisma.adminSession.create({
        data: {
          tokenHash: hashToken(rawToken),
          adminId: admin.id,
          ipAddress: context.ipAddress ?? null,
          userAgent: context.userAgent ?? null,
          expiresAt,
        },
      }),
      this.prisma.admin.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date() },
        select: {
          id: true,
          email: true,
          name: true,
          lastLoginAt: true,
        },
      }),
    ]);

    await this.audit.log({
      adminId: admin.id,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'Admin',
      entityId: admin.id,
      ipAddress: context.ipAddress ?? null,
    });

    return {
      admin: updatedAdmin,
      rawToken,
      expiresAt,
    };
  }

  async validateSession(rawToken: string): Promise<AuthenticatedAdmin | null> {
    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash: hashToken(rawToken) },
      include: {
        admin: {
          select: {
            id: true,
            email: true,
            name: true,
            isActive: true,
            lastLoginAt: true,
          },
        },
      },
    });

    if (!session || session.revokedAt !== null || session.expiresAt <= new Date()) {
      return null;
    }

    if (!session.admin.isActive) {
      return null;
    }

    return {
      id: session.admin.id,
      email: session.admin.email,
      name: session.admin.name,
      lastLoginAt: session.admin.lastLoginAt,
    };
  }

  async logout(rawToken: string | undefined, context: AuthRequestContext): Promise<void> {
    if (!rawToken) {
      return;
    }

    const tokenHash = hashToken(rawToken);
    const session = await this.prisma.adminSession.findUnique({
      where: { tokenHash },
      select: { id: true, adminId: true, revokedAt: true },
    });

    if (!session || session.revokedAt !== null) {
      return;
    }

    await this.prisma.adminSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });

    await this.audit.log({
      adminId: session.adminId,
      action: 'AUTH_LOGOUT',
      entityType: 'AdminSession',
      entityId: session.id,
      ipAddress: context.ipAddress ?? null,
    });
  }

  async requestPasswordReset(
    dto: RequestPasswordResetDto,
    context: AuthRequestContext,
  ): Promise<{ message: string }> {
    const genericResponse = {
      message:
        'If an active admin account matches that email, password reset instructions have been generated.',
    };

    const email = dto.email.trim().toLowerCase();
    const admin = await this.prisma.admin.findUnique({
      where: { email },
      select: { id: true, email: true, isActive: true },
    });

    if (!admin || !admin.isActive) {
      return genericResponse;
    }

    const rawToken = generateOpaqueToken(32);
    const expiresAt = new Date(Date.now() + this.getPasswordResetTtlMs());

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: { adminId: admin.id, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          tokenHash: hashToken(rawToken),
          adminId: admin.id,
          expiresAt,
        },
      }),
    ]);

    await this.audit.log({
      adminId: admin.id,
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      entityType: 'Admin',
      entityId: admin.id,
      ipAddress: context.ipAddress ?? null,
    });

    if (this.config.get<string>('NODE_ENV') !== 'production') {
      const appUrl = this.config.get<string>('APP_URL') ?? 'http://localhost:3000';
      this.logger.log(
        `[DEV ONLY] Password reset token for ${admin.email}: ${rawToken} (${appUrl}/admin/reset-password?token=${rawToken})`,
      );
    }

    return genericResponse;
  }

  async confirmPasswordReset(
    dto: ConfirmPasswordResetDto,
    context: AuthRequestContext,
  ): Promise<{ message: string }> {
    const tokenRecord = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(dto.token) },
      include: {
        admin: {
          select: { id: true, isActive: true },
        },
      },
    });

    if (
      !tokenRecord ||
      tokenRecord.usedAt !== null ||
      tokenRecord.expiresAt <= new Date() ||
      !tokenRecord.admin.isActive
    ) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: now },
      }),
      this.prisma.admin.update({
        where: { id: tokenRecord.adminId },
        data: { passwordHash: hashPassword(dto.newPassword) },
      }),
      this.prisma.adminSession.updateMany({
        where: { adminId: tokenRecord.adminId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);

    await this.audit.log({
      adminId: tokenRecord.adminId,
      action: 'AUTH_PASSWORD_RESET_COMPLETED',
      entityType: 'Admin',
      entityId: tokenRecord.adminId,
      ipAddress: context.ipAddress ?? null,
    });

    return { message: 'Password has been reset successfully. Please sign in again.' };
  }
}
