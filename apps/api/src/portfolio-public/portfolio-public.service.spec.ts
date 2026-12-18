import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PortfolioPublicService } from './portfolio-public.service';

describe('PortfolioPublicService', () => {
  let service: PortfolioPublicService;
  let prisma: {
    profile: { findFirst: jest.Mock };
    skillCategory: { findMany: jest.Mock };
    project: { count: jest.Mock; findMany: jest.Mock; findFirst: jest.Mock };
    projectCategory: { findMany: jest.Mock };
    technology: { findMany: jest.Mock };
    experience: { findMany: jest.Mock };
    education: { findMany: jest.Mock };
    certification: { findMany: jest.Mock };
    recommendation: { findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      profile: { findFirst: jest.fn() },
      skillCategory: { findMany: jest.fn() },
      project: { count: jest.fn(), findMany: jest.fn(), findFirst: jest.fn() },
      projectCategory: { findMany: jest.fn() },
      technology: { findMany: jest.fn() },
      experience: { findMany: jest.fn() },
      education: { findMany: jest.fn() },
      certification: { findMany: jest.fn() },
      recommendation: { findMany: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PortfolioPublicService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<PortfolioPublicService>(PortfolioPublicService);
  });

  it('returns public profile with visible social links only', async () => {
    prisma.profile.findFirst.mockResolvedValue({
      id: 'prof-1',
      fullName: 'Joshua Omotosho',
      headline: 'Full-Stack Software Engineer',
      shortBio: 'Short bio',
      bio: 'Full bio',
      location: 'Remote',
      email: 'joshua@example.com',
      avatarUrl: null,
      availabilityStatus: 'Open to work',
      socialLinks: [
        {
          id: 'soc-1',
          platform: 'github',
          label: 'GitHub',
          url: 'https://github.com/joshua-omotosho',
          icon: 'github',
          displayOrder: 1,
        },
      ],
    });

    const result = await service.getPublicProfile();
    expect(result.fullName).toBe('Joshua Omotosho');
    expect(result.socialLinks).toHaveLength(1);
    expect(prisma.profile.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isPublic: true },
      }),
    );
  });

  it('throws NotFoundException when no public profile exists', async () => {
    prisma.profile.findFirst.mockResolvedValue(null);
    await expect(service.getPublicProfile()).rejects.toThrow(NotFoundException);
  });

  it('groups visible skills by category and extracts featured skills', async () => {
    prisma.skillCategory.findMany.mockResolvedValue([
      {
        id: 'cat-1',
        name: 'Backend',
        slug: 'backend',
        description: null,
        displayOrder: 1,
        skills: [
          {
            id: 'sk-1',
            name: 'NestJS',
            slug: 'nestjs',
            icon: 'nestjs',
            proficiency: 90,
            isFeatured: true,
            displayOrder: 1,
          },
        ],
      },
      {
        id: 'cat-empty',
        name: 'Empty Category',
        slug: 'empty',
        description: null,
        displayOrder: 2,
        skills: [],
      },
    ]);

    const result = await service.getPublicSkills();
    expect(result.categories).toHaveLength(1);
    expect(result.featuredSkills).toHaveLength(1);
    expect(result.featuredSkills[0].name).toBe('NestJS');
  });

  it('lists only published projects with filters and pagination', async () => {
    prisma.project.count.mockResolvedValue(1);
    prisma.project.findMany.mockResolvedValue([
      {
        id: 'proj-1',
        title: 'Portfolio Platform',
        slug: 'portfolio-platform',
        summary: 'Full-stack platform',
        role: 'Full-Stack Engineer',
        isFeatured: true,
        githubUrl: 'https://github.com/example/repo',
        liveUrl: 'https://example.com',
        publishedAt: new Date('2026-12-01'),
        category: { id: 'cat-1', name: 'Full-Stack Web', slug: 'full-stack-web' },
        technologies: [
          { technology: { id: 'tech-1', name: 'TypeScript', slug: 'typescript', color: '#3178C6' } },
        ],
        images: [],
      },
    ]);
    prisma.projectCategory.findMany.mockResolvedValue([
      { id: 'cat-1', name: 'Full-Stack Web', slug: 'full-stack-web' },
    ]);
    prisma.technology.findMany.mockResolvedValue([
      { id: 'tech-1', name: 'TypeScript', slug: 'typescript', color: '#3178C6' },
    ]);

    const result = await service.listPublicProjects({
      search: 'Portfolio',
      category: 'full-stack-web',
      technology: 'typescript',
      page: 1,
      limit: 9,
      sort: 'order',
    });

    expect(prisma.project.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: ProjectStatus.PUBLISHED,
        }),
      }),
    );
    expect(result.items).toHaveLength(1);
    expect(result.items[0].technologies[0].name).toBe('TypeScript');
    expect(result.meta.total).toBe(1);
  });

  it('throws NotFoundException when project slug is missing or unpublished', async () => {
    prisma.project.findFirst.mockResolvedValue(null);
    await expect(service.getPublicProjectBySlug('draft-internal-tool')).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns visible experience, education, certification, and recommendation records', async () => {
    prisma.experience.findMany.mockResolvedValue([{ id: 'exp-1', company: 'AliveDev' }]);
    prisma.education.findMany.mockResolvedValue([{ id: 'edu-1', institution: 'FUTA' }]);
    prisma.certification.findMany.mockResolvedValue([]);
    prisma.recommendation.findMany.mockResolvedValue([{ id: 'rec-1', authorName: 'Jane Doe' }]);

    const result = await service.getPublicBackground();

    expect(result.experiences).toHaveLength(1);
    expect(result.educations).toHaveLength(1);
    expect(result.certifications).toHaveLength(0);
    expect(result.recommendations).toHaveLength(1);
  });
});
