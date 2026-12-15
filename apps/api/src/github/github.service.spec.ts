import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { GitHubService } from './github.service';

describe('GitHubService', () => {
  let service: GitHubService;
  let prisma: {
    gitHubRepository: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      upsert: jest.Mock;
      updateMany: jest.Mock;
    };
  };
  let audit: { log: jest.Mock };

  beforeEach(async () => {
    prisma = {
      gitHubRepository: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn(),
        updateMany: jest.fn(),
      },
    };
    audit = { log: jest.fn().mockResolvedValue(undefined) };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GitHubService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: audit },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => (key === 'GITHUB_USERNAME' ? 'JoshuaAlive' : undefined)),
          },
        },
      ],
    }).compile();

    service = module.get<GitHubService>(GitHubService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('syncs public GitHub repositories and logs audit event', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [
        {
          id: 101,
          name: 'JoshPortfolio',
          full_name: 'JoshuaAlive/JoshPortfolio',
          description: 'Portfolio platform',
          html_url: 'https://github.com/JoshuaAlive/JoshPortfolio',
          homepage: null,
          language: 'TypeScript',
          topics: ['nextjs', 'nestjs'],
          stargazers_count: 5,
          forks_count: 1,
          fork: false,
          archived: false,
          private: false,
          pushed_at: '2026-12-15T10:00:00Z',
        },
      ],
    } as Response);

    prisma.gitHubRepository.upsert.mockResolvedValue({});
    prisma.gitHubRepository.updateMany.mockResolvedValue({ count: 0 });
    prisma.gitHubRepository.findMany.mockResolvedValue([{ id: 'repo-1', name: 'JoshPortfolio' }]);

    const result = await service.syncRepositories('admin-1');
    expect(result.syncedCount).toBe(1);
    expect(prisma.gitHubRepository.upsert).toHaveBeenCalledTimes(1);
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'ADMIN_GITHUB_SYNCED' }),
    );
  });

  it('reports GitHub API rate limit errors clearly', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: false,
      status: 403,
    } as Response);

    await expect(service.syncRepositories('admin-1')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('throws NotFoundException when toggling missing repository', async () => {
    prisma.gitHubRepository.findUnique.mockResolvedValue(null);
    await expect(
      service.updateRepositorySelection('admin-1', 'missing', { isFeatured: true }),
    ).rejects.toThrow(NotFoundException);
  });
});
