import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AnalyticsEventType } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';

export interface UploadedResumeFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

@Injectable()
export class ResumesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  private getResumesDir(): string {
    return join(process.cwd(), 'uploads', 'resumes');
  }

  private getApiBaseUrl(): string {
    const port = this.config.get<string>('PORT') ?? '4000';
    return this.config.get<string>('API_PUBLIC_URL') ?? `http://localhost:${port}`;
  }

  validatePdfFile(file: UploadedResumeFile | undefined): asserts file is UploadedResumeFile {
    if (!file) {
      throw new BadRequestException('A PDF file is required');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF files (application/pdf) are allowed');
    }

    if (file.size <= 0 || file.size > MAX_RESUME_BYTES) {
      throw new BadRequestException('CV file must be between 1 byte and 5 MB');
    }

    const header = file.buffer.subarray(0, 5).toString('utf8');
    if (header !== '%PDF-') {
      throw new BadRequestException('Invalid PDF file signature');
    }
  }

  listAll() {
    return this.prisma.resume.findMany({
      orderBy: [{ isActive: 'desc' }, { uploadedAt: 'desc' }],
    });
  }

  async uploadResume(
    adminId: string,
    file: UploadedResumeFile | undefined,
    options: { title?: string; versionLabel?: string; activate?: boolean },
  ) {
    this.validatePdfFile(file);

    const dir = this.getResumesDir();
    mkdirSync(dir, { recursive: true });

    const storageKey = `${Date.now()}-${randomBytes(8).toString('hex')}.pdf`;
    writeFileSync(join(dir, storageKey), file.buffer);

    const fileUrl = `${this.getApiBaseUrl()}/public/cv/file`;
    const existingCount = await this.prisma.resume.count();
    const shouldActivate = options.activate ?? existingCount === 0;

    const created = await this.prisma.$transaction(async (tx) => {
      if (shouldActivate) {
        await tx.resume.updateMany({
          where: { isActive: true },
          data: { isActive: false },
        });
      }

      return tx.resume.create({
        data: {
          title: options.title?.trim() || 'Software Engineer CV',
          versionLabel: options.versionLabel?.trim() || `v${existingCount + 1}.0`,
          fileName: file.originalname,
          fileUrl,
          storageKey,
          mimeType: file.mimetype,
          fileSize: file.size,
          isActive: shouldActivate,
        },
      });
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_RESUME_UPLOADED',
      entityType: 'Resume',
      entityId: created.id,
      metadata: { versionLabel: created.versionLabel, isActive: created.isActive },
    });

    return created;
  }

  async activateResume(adminId: string, id: string) {
    const existing = await this.prisma.resume.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Resume version not found');
    }

    const [, updated] = await this.prisma.$transaction([
      this.prisma.resume.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      }),
      this.prisma.resume.update({
        where: { id },
        data: { isActive: true },
      }),
    ]);

    await this.audit.log({
      adminId,
      action: 'ADMIN_RESUME_ACTIVATED',
      entityType: 'Resume',
      entityId: id,
    });

    return updated;
  }

  async deleteResume(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.resume.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Resume version not found');
    }

    await this.prisma.resume.delete({ where: { id } });

    if (existing.storageKey) {
      const filePath = join(this.getResumesDir(), existing.storageKey);
      if (existsSync(filePath)) {
        unlinkSync(filePath);
      }
    }

    await this.audit.log({
      adminId,
      action: 'ADMIN_RESUME_DELETED',
      entityType: 'Resume',
      entityId: id,
    });

    return { deleted: true };
  }

  async getActiveResumeMetadata() {
    return this.prisma.resume.findFirst({
      where: { isActive: true },
      orderBy: { uploadedAt: 'desc' },
      select: {
        id: true,
        title: true,
        versionLabel: true,
        fileName: true,
        fileSize: true,
        mimeType: true,
        downloadCount: true,
        uploadedAt: true,
      },
    });
  }

  async getActiveResumeFile(recordDownload: boolean, metadata?: { referrer?: string | null }) {
    const active = await this.prisma.resume.findFirst({
      where: { isActive: true },
      orderBy: { uploadedAt: 'desc' },
    });

    if (!active || !active.storageKey) {
      throw new NotFoundException('No active CV is currently available');
    }

    const filePath = join(this.getResumesDir(), active.storageKey);
    if (!existsSync(filePath)) {
      throw new NotFoundException('Active CV file could not be found on storage');
    }

    const buffer = readFileSync(filePath);

    if (recordDownload) {
      await this.prisma.$transaction([
        this.prisma.resume.update({
          where: { id: active.id },
          data: { downloadCount: { increment: 1 } },
        }),
        this.prisma.analyticsEvent.create({
          data: {
            eventType: AnalyticsEventType.CV_DOWNLOAD,
            path: '/cv',
            resumeId: active.id,
            referrer: metadata?.referrer ?? null,
          },
        }),
      ]);
    }

    return {
      fileName: active.fileName,
      mimeType: active.mimeType,
      buffer,
    };
  }
}
