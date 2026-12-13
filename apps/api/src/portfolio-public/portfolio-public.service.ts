import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface PublicSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  displayOrder: number;
}

export interface PublicProfileResponse {
  id: string;
  fullName: string;
  headline: string;
  shortBio: string;
  bio: string;
  location: string | null;
  email: string | null;
  avatarUrl: string | null;
  availabilityStatus: string | null;
  socialLinks: PublicSocialLink[];
}

export interface PublicSkill {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  proficiency: number | null;
  isFeatured: boolean;
  displayOrder: number;
}

export interface PublicSkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
  skills: PublicSkill[];
}

export interface PublicSkillsResponse {
  categories: PublicSkillCategory[];
  featuredSkills: PublicSkill[];
}

@Injectable()
export class PortfolioPublicService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicProfile(): Promise<PublicProfileResponse> {
    const profile = await this.prisma.profile.findFirst({
      where: { isPublic: true },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        fullName: true,
        headline: true,
        shortBio: true,
        bio: true,
        location: true,
        email: true,
        avatarUrl: true,
        availabilityStatus: true,
        socialLinks: {
          where: { isVisible: true },
          orderBy: { displayOrder: 'asc' },
          select: {
            id: true,
            platform: true,
            label: true,
            url: true,
            icon: true,
            displayOrder: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException('Public profile not found');
    }

    return profile;
  }

  async getPublicSkills(): Promise<PublicSkillsResponse> {
    const categories = await this.prisma.skillCategory.findMany({
      where: { isVisible: true },
      orderBy: { displayOrder: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        displayOrder: true,
        skills: {
          where: { isVisible: true },
          orderBy: { displayOrder: 'asc' },
          select: {
            id: true,
            name: true,
            slug: true,
            icon: true,
            proficiency: true,
            isFeatured: true,
            displayOrder: true,
          },
        },
      },
    });

    const nonEmptyCategories = categories.filter((category) => category.skills.length > 0);
    const featuredSkills = nonEmptyCategories.flatMap((category) =>
      category.skills.filter((skill) => skill.isFeatured),
    );

    return {
      categories: nonEmptyCategories,
      featuredSkills,
    };
  }
}
