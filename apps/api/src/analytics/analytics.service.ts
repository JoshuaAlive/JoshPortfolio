import { Injectable } from '@nestjs/common';
import { AnalyticsEventType, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AnalyticsSummaryQueryDto, RecordAnalyticsEventDto } from './dto/analytics.dto';

function sanitizePath(rawPath: string): string {
  const withoutQuery = rawPath.split('?')[0]?.split('#')[0] ?? '/';
  return withoutQuery.slice(0, 200) || '/';
}

function sanitizeReferrer(rawReferrer?: string): string | null {
  if (!rawReferrer) return null;
  try {
    const parsed = new URL(rawReferrer);
    return parsed.hostname.slice(0, 120);
  } catch {
    return null;
  }
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async recordEvent(
    dto: RecordAnalyticsEventDto,
    deviceType: 'desktop' | 'mobile' | 'tablet',
  ): Promise<{ recorded: true }> {
    let resolvedProjectId = dto.projectId ?? null;

    if (!resolvedProjectId && dto.projectSlug) {
      const project = await this.prisma.project.findFirst({
        where: { slug: dto.projectSlug, status: ProjectStatus.PUBLISHED },
        select: { id: true },
      });
      resolvedProjectId = project?.id ?? null;
    }

    await this.prisma.analyticsEvent.create({
      data: {
        eventType: dto.eventType,
        path: sanitizePath(dto.path),
        projectId: resolvedProjectId,
        resumeId: dto.resumeId ?? null,
        referrer: sanitizeReferrer(dto.referrer),
        deviceType,
      },
    });

    return { recorded: true };
  }

  async getAdminSummary(query: AnalyticsSummaryQueryDto) {
    const now = new Date();
    const toDate = query.to ? new Date(`${query.to.slice(0, 10)}T23:59:59.999Z`) : now;
    const defaultFrom = new Date(toDate.getTime() - 29 * 24 * 60 * 60 * 1000);
    defaultFrom.setUTCHours(0, 0, 0, 0);
    const fromDate = query.from ? new Date(`${query.from.slice(0, 10)}T00:00:00.000Z`) : defaultFrom;

    const where = {
      createdAt: {
        gte: fromDate,
        lte: toDate,
      },
    };

    const [pageViews, projectViews, cvDownloads, events] = await Promise.all([
      this.prisma.analyticsEvent.count({
        where: { ...where, eventType: AnalyticsEventType.PAGE_VIEW },
      }),
      this.prisma.analyticsEvent.count({
        where: { ...where, eventType: AnalyticsEventType.PROJECT_VIEW },
      }),
      this.prisma.analyticsEvent.count({
        where: { ...where, eventType: AnalyticsEventType.CV_DOWNLOAD },
      }),
      this.prisma.analyticsEvent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        select: {
          eventType: true,
          path: true,
          projectId: true,
          resumeId: true,
          deviceType: true,
          createdAt: true,
          project: {
            select: { id: true, title: true, slug: true },
          },
          resume: {
            select: { id: true, title: true, versionLabel: true },
          },
        },
      }),
    ]);

    const pageCounts = new Map<string, number>();
    const projectCounts = new Map<
      string,
      { id: string; title: string; slug: string; views: number }
    >();
    const resumeCounts = new Map<
      string,
      { id: string; title: string; versionLabel: string; downloads: number }
    >();
    const deviceCounts = new Map<string, number>();

    for (const event of events) {
      if (event.deviceType) {
        deviceCounts.set(event.deviceType, (deviceCounts.get(event.deviceType) ?? 0) + 1);
      }

      if (event.eventType === AnalyticsEventType.PAGE_VIEW) {
        pageCounts.set(event.path, (pageCounts.get(event.path) ?? 0) + 1);
      }

      if (event.eventType === AnalyticsEventType.PROJECT_VIEW && event.project) {
        const current = projectCounts.get(event.project.id) ?? {
          id: event.project.id,
          title: event.project.title,
          slug: event.project.slug,
          views: 0,
        };
        current.views += 1;
        projectCounts.set(event.project.id, current);
      }

      if (event.eventType === AnalyticsEventType.CV_DOWNLOAD && event.resume) {
        const current = resumeCounts.get(event.resume.id) ?? {
          id: event.resume.id,
          title: event.resume.title,
          versionLabel: event.resume.versionLabel,
          downloads: 0,
        };
        current.downloads += 1;
        resumeCounts.set(event.resume.id, current);
      }
    }

    const topPages = Array.from(pageCounts.entries())
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const popularProjects = Array.from(projectCounts.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const cvDownloadsByVersion = Array.from(resumeCounts.values()).sort(
      (a, b) => b.downloads - a.downloads,
    );

    const devices = Array.from(deviceCounts.entries()).map(([deviceType, count]) => ({
      deviceType,
      count,
    }));

    return {
      range: {
        from: fromDate.toISOString().slice(0, 10),
        to: toDate.toISOString().slice(0, 10),
      },
      totals: {
        pageViews,
        projectViews,
        cvDownloads,
        totalEvents: pageViews + projectViews + cvDownloads,
      },
      topPages,
      popularProjects,
      cvDownloadsByVersion,
      devices,
    };
  }
}
