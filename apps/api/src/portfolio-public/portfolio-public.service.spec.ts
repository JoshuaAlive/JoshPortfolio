import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { PortfolioPublicService } from './portfolio-public.service';

describe('PortfolioPublicService', () => {
  let service: PortfolioPublicService;
  let prisma: {
    profile: { findFirst: jest.Mock };
    skillCategory: { findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      profile: { findFirst: jest.fn() },
      skillCategory: { findMany: jest.fn() },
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
});
