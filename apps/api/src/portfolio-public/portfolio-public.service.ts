import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ListProjectsQueryDto } from './dto/list-projects.query.dto';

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

export interface PublicProjectTechnology {
  id: string;
  name: string;
  slug: string;
  color: string | null;
}

export interface PublicProjectCategory {
  id: string;
  name: string;
  slug: string;
}

export interface PublicProjectImage {
  id: string;
  url: string;
  altText: string | null;
  caption: string | null;
  isCover: boolean;
  displayOrder: number;
}

export interface PublicProjectListItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  role: string | null;
  isFeatured: boolean;
  githubUrl: string | null;
  liveUrl: string | null;
  publishedAt: Date | null;
  category: PublicProjectCategory | null;
  technologies: PublicProjectTechnology[];
  coverImage: PublicProjectImage | null;
}

export interface PublicProjectDetail extends PublicProjectListItem {
  description: string;
  problem: string | null;
  solution: string | null;
  features: string[];
  images: PublicProjectImage[];
}

export interface PublicProjectsListResponse {
  items: PublicProjectListItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    categories: PublicProjectCategory[];
    technologies: PublicProjectTechnology[];
  };
}

export interface PublicExperience {
  id: string;
  company: string;
  role: string;
  location: string | null;
  employmentType: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  displayOrder: number;
}

export interface PublicEducation {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string | null;
  location: string | null;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  grade: string | null;
  description: string | null;
  displayOrder: number;
}

export interface PublicCertification {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate: Date | null;
  credentialId: string | null;
  credentialUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
}

export interface PublicRecommendation {
  id: string;
  authorName: string;
  authorRole: string | null;
  company: string | null;
  relationship: string | null;
  content: string | null;
  authorUrl: string | null;
  fileUrl: string | null;
  displayOrder: number;
}

export interface PublicBackgroundResponse {
  experiences: PublicExperience[];
  educations: PublicEducation[];
  certifications: PublicCertification[];
  recommendations: PublicRecommendation[];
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

  private getProjectOrderBy(
    sort: ListProjectsQueryDto['sort'],
  ): Prisma.ProjectOrderByWithRelationInput[] {
    switch (sort) {
      case 'newest':
        return [{ publishedAt: 'desc' }, { createdAt: 'desc' }];
      case 'oldest':
        return [{ publishedAt: 'asc' }, { createdAt: 'asc' }];
      case 'title':
        return [{ title: 'asc' }];
      case 'order':
      default:
        return [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { publishedAt: 'desc' }];
    }
  }

  async listPublicProjects(query: ListProjectsQueryDto): Promise<PublicProjectsListResponse> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 9;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where: Prisma.ProjectWhereInput = {
      status: ProjectStatus.PUBLISHED,
      ...(typeof query.featured === 'boolean' ? { isFeatured: query.featured } : {}),
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(query.technology
        ? { technologies: { some: { technology: { slug: query.technology } } } }
        : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { summary: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, rawProjects, categories, technologies] = await Promise.all([
      this.prisma.project.count({ where }),
      this.prisma.project.findMany({
        where,
        orderBy: this.getProjectOrderBy(query.sort),
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          slug: true,
          summary: true,
          role: true,
          isFeatured: true,
          githubUrl: true,
          liveUrl: true,
          publishedAt: true,
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          technologies: {
            select: {
              technology: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  color: true,
                },
              },
            },
          },
          images: {
            orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }],
            take: 1,
            select: {
              id: true,
              url: true,
              altText: true,
              caption: true,
              isCover: true,
              displayOrder: true,
            },
          },
        },
      }),
      this.prisma.projectCategory.findMany({
        where: { projects: { some: { status: ProjectStatus.PUBLISHED } } },
        orderBy: { displayOrder: 'asc' },
        select: { id: true, name: true, slug: true },
      }),
      this.prisma.technology.findMany({
        where: { projects: { some: { project: { status: ProjectStatus.PUBLISHED } } } },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, slug: true, color: true },
      }),
    ]);

    const items: PublicProjectListItem[] = rawProjects.map((project) => ({
      id: project.id,
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      role: project.role,
      isFeatured: project.isFeatured,
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      publishedAt: project.publishedAt,
      category: project.category,
      technologies: project.technologies.map((item) => item.technology),
      coverImage: project.images[0] ?? null,
    }));

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      filters: {
        categories,
        technologies,
      },
    };
  }

  async getPublicProjectBySlug(slug: string): Promise<PublicProjectDetail> {
    const project = await this.prisma.project.findFirst({
      where: {
        slug,
        status: ProjectStatus.PUBLISHED,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        description: true,
        problem: true,
        solution: true,
        role: true,
        features: true,
        isFeatured: true,
        githubUrl: true,
        liveUrl: true,
        publishedAt: true,
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        technologies: {
          select: {
            technology: {
              select: {
                id: true,
                name: true,
                slug: true,
                color: true,
              },
            },
          },
        },
        images: {
          orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }],
          select: {
            id: true,
            url: true,
            altText: true,
            caption: true,
            isCover: true,
            displayOrder: true,
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Published project not found');
    }

    return {
      id: project.id,
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description: project.description,
      problem: project.problem,
      solution: project.solution,
      role: project.role,
      features: project.features,
      isFeatured: project.isFeatured,
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      publishedAt: project.publishedAt,
      category: project.category,
      technologies: project.technologies.map((item) => item.technology),
      coverImage: project.images[0] ?? null,
      images: project.images,
    };
  }

  async getPublicBackground(): Promise<PublicBackgroundResponse> {
    const [experiences, educations, certifications, recommendations] = await Promise.all([
      this.prisma.experience.findMany({
        where: { isVisible: true },
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
        select: {
          id: true,
          company: true,
          role: true,
          location: true,
          employmentType: true,
          startDate: true,
          endDate: true,
          isCurrent: true,
          description: true,
          responsibilities: true,
          achievements: true,
          displayOrder: true,
        },
      }),
      this.prisma.education.findMany({
        where: { isVisible: true },
        orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
        select: {
          id: true,
          institution: true,
          qualification: true,
          fieldOfStudy: true,
          location: true,
          startDate: true,
          endDate: true,
          isCurrent: true,
          grade: true,
          description: true,
          displayOrder: true,
        },
      }),
      this.prisma.certification.findMany({
        where: { isVisible: true },
        orderBy: [{ displayOrder: 'asc' }, { issueDate: 'desc' }],
        select: {
          id: true,
          name: true,
          issuer: true,
          issueDate: true,
          expiryDate: true,
          credentialId: true,
          credentialUrl: true,
          fileUrl: true,
          displayOrder: true,
        },
      }),
      this.prisma.recommendation.findMany({
        where: { isVisible: true },
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          authorName: true,
          authorRole: true,
          company: true,
          relationship: true,
          content: true,
          authorUrl: true,
          fileUrl: true,
          displayOrder: true,
        },
      }),
    ]);

    return { experiences, educations, certifications, recommendations };
  }
}
