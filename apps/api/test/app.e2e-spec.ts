import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser = require('cookie-parser');
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { hashPassword, hashToken } from '../src/common/crypto.util';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Portfolio API (e2e)', () => {
  let app: INestApplication;

  const adminRecord = {
    id: 'admin-1',
    email: 'admin@joshportfolio.local',
    name: 'Joshua Omotosho',
    passwordHash: hashPassword('StrongDevPassword123!'),
    isActive: true,
    lastLoginAt: null,
  };

  let activeSession: {
    id: string;
    tokenHash: string;
    adminId: string;
    revokedAt: Date | null;
    expiresAt: Date;
  } | null = null;

  const mockPrisma = {
    isHealthy: jest.fn().mockResolvedValue(true),
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    admin: {
      findUnique: jest.fn(({ where }: { where: { email: string } }) =>
        Promise.resolve(where.email === adminRecord.email ? adminRecord : null),
      ),
      update: jest.fn(() => Promise.resolve({ ...adminRecord, lastLoginAt: new Date() })),
    },
    adminSession: {
      create: jest.fn(({ data }: { data: { tokenHash: string; adminId: string; expiresAt: Date } }) => {
        activeSession = {
          id: 'sess-1',
          tokenHash: data.tokenHash,
          adminId: data.adminId,
          revokedAt: null,
          expiresAt: data.expiresAt,
        };
        return Promise.resolve(activeSession);
      }),
      findUnique: jest.fn(({ where }: { where: { tokenHash: string } }) => {
        if (activeSession && activeSession.tokenHash === where.tokenHash) {
          return Promise.resolve({
            ...activeSession,
            admin: adminRecord,
          });
        }
        return Promise.resolve(null);
      }),
      update: jest.fn(() => {
        if (activeSession) activeSession.revokedAt = new Date();
        return Promise.resolve(activeSession);
      }),
    },
    activityLog: {
      create: jest.fn().mockResolvedValue({ id: 'log-1' }),
    },
    project: {
      findFirst: jest.fn().mockResolvedValue(null),
    },
    contactMessage: {
      create: jest.fn().mockResolvedValue({
        id: 'msg-1',
        senderName: 'Recruiter',
        senderEmail: 'recruiter@example.com',
        company: null,
        subject: 'Role',
        message: 'Interested in speaking about an engineering role.',
      }),
    },
    analyticsEvent: {
      create: jest.fn().mockResolvedValue({ id: 'evt-1' }),
    },
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok status', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('up');
  });

  it('blocks unauthenticated access to all protected admin routes', async () => {
    const protectedGetRoutes = [
      '/auth/me',
      '/admin/profile',
      '/admin/projects',
      '/admin/resumes',
      '/admin/messages',
      '/admin/analytics/summary',
      '/admin/github/repositories',
    ];

    for (const route of protectedGetRoutes) {
      await request(app.getHttpServer()).get(route).expect(401);
    }
  });

  it('allows valid admin login with HttpOnly cookie and rejects invalid password', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@joshportfolio.local', password: 'WrongPassword!' })
      .expect(401);

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@joshportfolio.local', password: 'StrongDevPassword123!' })
      .expect(200);

    const setCookieHeader = loginRes.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [String(setCookieHeader)];
    expect(cookies[0]).toContain('HttpOnly');

    const meRes = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Cookie', cookies)
      .expect(200);

    expect(meRes.body.admin.email).toBe('admin@joshportfolio.local');
  });

  it('returns 404 for unpublished/missing project slug', async () => {
    await request(app.getHttpServer())
      .get('/public/projects/draft-internal-tool')
      .expect(404);
  });

  it('validates contact form submissions and accepts valid payloads', async () => {
    await request(app.getHttpServer())
      .post('/public/contact')
      .send({
        senderName: 'Recruiter',
        senderEmail: 'recruiter@example.com',
        subject: 'Hello',
        message: 'short',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/public/contact')
      .send({
        senderName: 'Recruiter',
        senderEmail: 'recruiter@example.com',
        subject: 'Engineering Role',
        message: 'We would love to schedule an introductory engineering call.',
      })
      .expect(201);
  });

  it('validates analytics event paths and accepts valid events', async () => {
    await request(app.getHttpServer())
      .post('/public/analytics/events')
      .send({ eventType: 'PAGE_VIEW', path: 'no-leading-slash' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/public/analytics/events')
      .send({ eventType: 'PAGE_VIEW', path: '/projects' })
      .expect(202);
  });
});
