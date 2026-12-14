import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { MAX_RESUME_BYTES, ResumesService } from './resumes.service';

describe('ResumesService', () => {
  let service: ResumesService;
  let prisma: {
    resume: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      updateMany: jest.Mock;
      update: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let audit: { log: jest.Mock };

  beforeEach(async () => {
    prisma = {
      resume: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        updateMany: jest.fn(),
        update: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };

    audit = { log: jest.fn().mockResolvedValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumesService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: audit },
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue('4000') },
        },
      ],
    }).compile();

    service = module.get<ResumesService>(ResumesService);
  });

  it('rejects non-PDF mime types', () => {
    expect(() =>
      service.validatePdfFile({
        originalname: 'notes.txt',
        mimetype: 'text/plain',
        size: 120,
        buffer: Buffer.from('hello'),
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects oversized PDF files', () => {
    expect(() =>
      service.validatePdfFile({
        originalname: 'huge.pdf',
        mimetype: 'application/pdf',
        size: MAX_RESUME_BYTES + 1,
        buffer: Buffer.from('%PDF-1.7'),
      }),
    ).toThrow(BadRequestException);
  });

  it('rejects files without %PDF- magic header', () => {
    expect(() =>
      service.validatePdfFile({
        originalname: 'fake.pdf',
        mimetype: 'application/pdf',
        size: 100,
        buffer: Buffer.from('NOTAPDF'),
      }),
    ).toThrow(BadRequestException);
  });

  it('activates a resume version atomically', async () => {
    prisma.resume.findUnique.mockResolvedValue({ id: 'res-2', isActive: false });
    prisma.resume.updateMany.mockResolvedValue({ count: 1 });
    prisma.resume.update.mockResolvedValue({ id: 'res-2', isActive: true });

    const updated = await service.activateResume('admin-1', 'res-2');
    expect(updated.isActive).toBe(true);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        adminId: 'admin-1',
        action: 'ADMIN_RESUME_ACTIVATED',
        entityId: 'res-2',
      }),
    );
  });

  it('throws NotFoundException when no active CV exists', async () => {
    prisma.resume.findFirst.mockResolvedValue(null);
    await expect(service.getActiveResumeFile(false)).rejects.toThrow(NotFoundException);
  });
});
