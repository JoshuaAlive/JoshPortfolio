import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { AdminProjectsService } from './admin-projects.service';

describe('AdminProjectsService', () => {
  let service: AdminProjectsService;
  let prisma: {
    project: { findUnique: jest.Mock; update: jest.Mock; count: jest.Mock; findMany: jest.Mock };
    projectCategory: { findMany: jest.Mock };
    technology: { upsert: jest.Mock };
    projectImage: { findFirst: jest.Mock; updateMany: jest.Mock; update: jest.Mock; findMany: jest.Mock };
    $transaction: jest.Mock;
  };
  let audit: { log: jest.Mock };

  beforeEach(async () => {
    prisma = {
      project: {
        findUnique: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
        findMany: jest.fn(),
      },
      projectCategory: { findMany: jest.fn() },
      technology: { upsert: jest.fn() },
      projectImage: {
        findFirst: jest.fn(),
        updateMany: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };

    audit = { log: jest.fn().mockResolvedValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminProjectsService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: audit },
      ],
    }).compile();

    service = module.get<AdminProjectsService>(AdminProjectsService);
  });

  it('publishes a draft project and logs audit entry', async () => {
    const projectRecord = {
      id: 'proj-1',
      title: 'Portfolio',
      slug: 'portfolio',
      status: ProjectStatus.DRAFT,
      publishedAt: null,
      category: null,
      technologies: [],
      images: [],
    };

    prisma.project.findUnique
      .mockResolvedValueOnce(projectRecord)
      .mockResolvedValueOnce({ ...projectRecord, status: ProjectStatus.PUBLISHED });
    prisma.project.update.mockResolvedValue({});

    const result = await service.updateProjectStatus('admin-1', 'proj-1', ProjectStatus.PUBLISHED);

    expect(result.status).toBe(ProjectStatus.PUBLISHED);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        adminId: 'admin-1',
        action: 'ADMIN_PROJECT_STATUS_PUBLISHED',
        entityId: 'proj-1',
      }),
    );
  });

  it('throws NotFoundException when updating missing project', async () => {
    prisma.project.findUnique.mockResolvedValue(null);
    await expect(
      service.updateProjectStatus('admin-1', 'missing', ProjectStatus.PUBLISHED),
    ).rejects.toThrow(NotFoundException);
  });
});
