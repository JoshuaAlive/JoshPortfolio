import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { hashPassword, hashToken } from '../common/crypto.util';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    admin: { findUnique: jest.Mock; update: jest.Mock };
    adminSession: { create: jest.Mock; findUnique: jest.Mock; update: jest.Mock; updateMany: jest.Mock };
    passwordResetToken: { findUnique: jest.Mock; update: jest.Mock; updateMany: jest.Mock; create: jest.Mock };
    $transaction: jest.Mock;
  };
  let audit: { log: jest.Mock };

  beforeEach(async () => {
    prisma = {
      admin: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      adminSession: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      passwordResetToken: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        create: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };

    audit = {
      log: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: audit },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const map: Record<string, string> = {
                SESSION_COOKIE_NAME: 'josh_admin_session',
                SESSION_TTL_HOURS: '24',
                PASSWORD_RESET_TTL_MINUTES: '30',
                NODE_ENV: 'test',
              };
              return map[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('logs in a valid active admin and creates a session', async () => {
    const passwordHash = hashPassword('ValidPassword123!');
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@joshportfolio.local',
      name: 'Joshua',
      passwordHash,
      isActive: true,
    });
    prisma.adminSession.create.mockResolvedValue({ id: 'sess-1' });
    prisma.admin.update.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@joshportfolio.local',
      name: 'Joshua',
      lastLoginAt: new Date(),
    });

    const result = await service.login(
      { email: 'ADMIN@joshportfolio.local', password: 'ValidPassword123!' },
      { ipAddress: '127.0.0.1' },
    );

    expect(result.admin.id).toBe('admin-1');
    expect(result.rawToken).toBeTruthy();
    expect(prisma.adminSession.create).toHaveBeenCalledTimes(1);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'AUTH_LOGIN_SUCCESS', adminId: 'admin-1' }),
    );
  });

  it('rejects invalid credentials and logs failure', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@joshportfolio.local',
      name: 'Joshua',
      passwordHash: hashPassword('CorrectPassword123!'),
      isActive: true,
    });

    await expect(
      service.login(
        { email: 'admin@joshportfolio.local', password: 'WrongPassword!' },
        { ipAddress: '127.0.0.1' },
      ),
    ).rejects.toThrow(UnauthorizedException);

    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'AUTH_LOGIN_FAILED', adminId: 'admin-1' }),
    );
  });

  it('returns null for expired or revoked sessions', async () => {
    prisma.adminSession.findUnique.mockResolvedValue({
      id: 'sess-1',
      revokedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      admin: { id: 'admin-1', email: 'a@b.com', name: 'Joshua', isActive: true, lastLoginAt: null },
    });

    const result = await service.validateSession('some-token');
    expect(result).toBeNull();
  });

  it('rejects expired or already-used password reset tokens', async () => {
    prisma.passwordResetToken.findUnique.mockResolvedValue({
      id: 'prt-1',
      tokenHash: hashToken('used-token'),
      adminId: 'admin-1',
      usedAt: new Date(),
      expiresAt: new Date(Date.now() + 60_000),
      admin: { id: 'admin-1', isActive: true },
    });

    await expect(
      service.confirmPasswordReset(
        { token: 'used-token', newPassword: 'NewStrongPassword123!' },
        { ipAddress: '127.0.0.1' },
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
