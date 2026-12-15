import { Test, TestingModule } from '@nestjs/testing';
import { AnalyticsEventType, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsService } from './analytics.service';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let prisma: {
    project: { findFirst: jest.Mock };
    analyticsEvent: { create: jest.Mock; count: jest.Mock; findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      project: { findFirst: jest.fn() },
      analyticsEvent: {
        create: jest.fn().mockResolvedValue({ id: 'evt-1' }),
        count: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
  });

  it('strips query parameters and resolves published project slug', async () => {
    prisma.project.findFirst.mockResolvedValue({ id: 'proj-1' });

    const result = await service.recordEvent(
      {
        eventType: AnalyticsEventType.PROJECT_VIEW,
        path: '/projects/portfolio?utm_source=linkedin&token=secret',
        projectSlug: 'portfolio',
        referrer: 'https://www.linkedin.com/feed/',
      },
      'desktop',
    );

    expect(result.recorded).toBe(true);
    expect(prisma.project.findFirst).toHaveBeenCalledWith({
      where: { slug: 'portfolio', status: ProjectStatus.PUBLISHED },
      select: { id: true },
    });
    expect(prisma.analyticsEvent.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        eventType: AnalyticsEventType.PROJECT_VIEW,
        path: '/projects/portfolio',
        projectId: 'proj-1',
        referrer: 'www.linkedin.com',
        deviceType: 'desktop',
      }),
    });
  });

  it('aggregates totals, popular projects, and CV downloads for a date range', async () => {
    prisma.analyticsEvent.count
      .mockResolvedValueOnce(12)
      .mockResolvedValueOnce(5)
      .mockResolvedValueOnce(3);
    prisma.analyticsEvent.findMany.mockResolvedValue([
      {
        eventType: AnalyticsEventType.PAGE_VIEW,
        path: '/',
        projectId: null,
        resumeId: null,
        deviceType: 'desktop',
        createdAt: new Date(),
        project: null,
        resume: null,
      },
      {
        eventType: AnalyticsEventType.PROJECT_VIEW,
        path: '/projects/portfolio',
        projectId: 'proj-1',
        resumeId: null,
        deviceType: 'mobile',
        createdAt: new Date(),
        project: { id: 'proj-1', title: 'Portfolio', slug: 'portfolio' },
        resume: null,
      },
      {
        eventType: AnalyticsEventType.CV_DOWNLOAD,
        path: '/cv',
        projectId: null,
        resumeId: 'res-1',
        deviceType: 'desktop',
        createdAt: new Date(),
        project: null,
        resume: { id: 'res-1', title: 'Software Engineer CV', versionLabel: 'v1.0' },
      },
    ]);

    const summary = await service.getAdminSummary({
      from: '2026-12-01',
      to: '2026-12-15',
    });

    expect(summary.totals).toEqual({
      pageViews: 12,
      projectViews: 5,
      cvDownloads: 3,
      totalEvents: 20,
    });
    expect(summary.popularProjects[0].views).toBe(1);
    expect(summary.cvDownloadsByVersion[0].downloads).toBe(1);
  });
});
