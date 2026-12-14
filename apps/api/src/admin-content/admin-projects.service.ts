import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProjectStatus } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../common/slug.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  AddProjectImageDto,
  AdminListProjectsQueryDto,
  CreateProjectDto,
  UpdateProjectDto,
} from './dto/projects.dto';

@Injectable()
export class AdminProjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listProjectCategories() {
    return this.prisma.projectCategory.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async listProjects(query: AdminListProjectsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where: Prisma.ProjectWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { slug: { contains: search, mode: 'insensitive' } },
              { summary: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.project.count({ where }),
      this.prisma.project.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { updatedAt: 'desc' }],
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
          technologies: {
            include: { technology: { select: { id: true, name: true, slug: true } } },
          },
          images: {
            orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }],
          },
        },
      }),
    ]);

    return {
      items: items.map((project) => ({
        ...project,
        technologies: project.technologies.map((item) => item.technology),
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getProjectById(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        technologies: {
          include: { technology: { select: { id: true, name: true, slug: true } } },
        },
        images: {
          orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return {
      ...project,
      technologies: project.technologies.map((item) => item.technology),
    };
  }

  private async resolveTechnologyIds(names: string[] = []): Promise<string[]> {
    const uniqueNames = Array.from(
      new Set(names.map((name) => name.trim()).filter((name) => name.length > 0)),
    );

    const ids: string[] = [];
    for (const name of uniqueNames) {
      const slug = slugify(name);
      if (!slug) continue;

      const tech = await this.prisma.technology.upsert({
        where: { slug },
        update: {},
        create: { name, slug },
        select: { id: true },
      });
      ids.push(tech.id);
    }
    return ids;
  }

  async createProject(adminId: string, dto: CreateProjectDto) {
    const slug = slugify(dto.slug || dto.title);
    if (!slug) {
      throw new BadRequestException('Project slug cannot be empty');
    }

    const status = dto.status ?? ProjectStatus.DRAFT;
    const techIds = await this.resolveTechnologyIds(dto.technologyNames);

    try {
      const created = await this.prisma.project.create({
        data: {
          title: dto.title.trim(),
          slug,
          summary: dto.summary.trim(),
          description: dto.description.trim(),
          problem: dto.problem?.trim() || null,
          solution: dto.solution?.trim() || null,
          role: dto.role?.trim() || null,
          features: dto.features?.map((f) => f.trim()).filter(Boolean) ?? [],
          status,
          isFeatured: dto.isFeatured ?? false,
          displayOrder: dto.displayOrder ?? 0,
          githubUrl: dto.githubUrl?.trim() || null,
          liveUrl: dto.liveUrl?.trim() || null,
          publishedAt: status === ProjectStatus.PUBLISHED ? new Date() : null,
          categoryId: dto.categoryId || null,
          technologies: {
            create: techIds.map((technologyId) => ({ technologyId })),
          },
        },
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_PROJECT_CREATED',
        entityType: 'Project',
        entityId: created.id,
        metadata: { slug: created.slug, status: created.status },
      });

      return this.getProjectById(created.id);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A project with this slug already exists');
      }
      throw error;
    }
  }

  async updateProject(adminId: string, id: string, dto: UpdateProjectDto) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    const nextSlug = dto.slug !== undefined ? slugify(dto.slug) : undefined;
    if (nextSlug !== undefined && !nextSlug) {
      throw new BadRequestException('Project slug cannot be empty');
    }

    const techIds =
      dto.technologyNames !== undefined
        ? await this.resolveTechnologyIds(dto.technologyNames)
        : undefined;

    try {
      await this.prisma.$transaction(async (tx) => {
        if (techIds !== undefined) {
          await tx.projectTechnology.deleteMany({ where: { projectId: id } });
        }

        await tx.project.update({
          where: { id },
          data: {
            ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
            ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
            ...(dto.summary !== undefined ? { summary: dto.summary.trim() } : {}),
            ...(dto.description !== undefined ? { description: dto.description.trim() } : {}),
            ...(dto.problem !== undefined ? { problem: dto.problem?.trim() || null } : {}),
            ...(dto.solution !== undefined ? { solution: dto.solution?.trim() || null } : {}),
            ...(dto.role !== undefined ? { role: dto.role?.trim() || null } : {}),
            ...(dto.features !== undefined
              ? { features: dto.features.map((f) => f.trim()).filter(Boolean) }
              : {}),
            ...(dto.status !== undefined
              ? {
                  status: dto.status,
                  publishedAt:
                    dto.status === ProjectStatus.PUBLISHED && !existing.publishedAt
                      ? new Date()
                      : existing.publishedAt,
                }
              : {}),
            ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
            ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
            ...(dto.githubUrl !== undefined ? { githubUrl: dto.githubUrl?.trim() || null } : {}),
            ...(dto.liveUrl !== undefined ? { liveUrl: dto.liveUrl?.trim() || null } : {}),
            ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId || null } : {}),
            ...(techIds !== undefined
              ? {
                  technologies: {
                    create: techIds.map((technologyId) => ({ technologyId })),
                  },
                }
              : {}),
          },
        });
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_PROJECT_UPDATED',
        entityType: 'Project',
        entityId: id,
      });

      return this.getProjectById(id);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A project with this slug already exists');
      }
      throw error;
    }
  }

  async updateProjectStatus(adminId: string, id: string, status: ProjectStatus) {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    await this.prisma.project.update({
      where: { id },
      data: {
        status,
        publishedAt:
          status === ProjectStatus.PUBLISHED && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
      },
    });

    await this.audit.log({
      adminId,
      action: `ADMIN_PROJECT_STATUS_${status}`,
      entityType: 'Project',
      entityId: id,
    });

    return this.getProjectById(id);
  }

  async deleteProject(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.project.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Project not found');
    }

    await this.prisma.project.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_PROJECT_DELETED',
      entityType: 'Project',
      entityId: id,
    });

    return { deleted: true };
  }

  async addProjectImage(adminId: string, projectId: string, dto: AddProjectImageDto) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const existingCount = await this.prisma.projectImage.count({ where: { projectId } });
    const shouldBeCover = dto.isCover ?? existingCount === 0;

    const image = await this.prisma.$transaction(async (tx) => {
      if (shouldBeCover) {
        await tx.projectImage.updateMany({
          where: { projectId, isCover: true },
          data: { isCover: false },
        });
      }

      return tx.projectImage.create({
        data: {
          projectId,
          url: dto.url.trim(),
          altText: dto.altText?.trim() || null,
          caption: dto.caption?.trim() || null,
          isCover: shouldBeCover,
          displayOrder: existingCount,
        },
      });
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_PROJECT_IMAGE_ADDED',
      entityType: 'ProjectImage',
      entityId: image.id,
      metadata: { projectId },
    });

    return image;
  }

  async reorderProjectImages(adminId: string, projectId: string, imageIds: string[]) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    await this.prisma.$transaction(
      imageIds.map((imageId, index) =>
        this.prisma.projectImage.updateMany({
          where: { id: imageId, projectId },
          data: { displayOrder: index },
        }),
      ),
    );

    await this.audit.log({
      adminId,
      action: 'ADMIN_PROJECT_IMAGES_REORDERED',
      entityType: 'Project',
      entityId: projectId,
    });

    return this.prisma.projectImage.findMany({
      where: { projectId },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async setCoverImage(adminId: string, projectId: string, imageId: string) {
    const image = await this.prisma.projectImage.findFirst({
      where: { id: imageId, projectId },
    });
    if (!image) {
      throw new NotFoundException('Project image not found');
    }

    await this.prisma.$transaction([
      this.prisma.projectImage.updateMany({
        where: { projectId, isCover: true },
        data: { isCover: false },
      }),
      this.prisma.projectImage.update({
        where: { id: imageId },
        data: { isCover: true },
      }),
    ]);

    await this.audit.log({
      adminId,
      action: 'ADMIN_PROJECT_COVER_SET',
      entityType: 'ProjectImage',
      entityId: imageId,
      metadata: { projectId },
    });

    return this.prisma.projectImage.findMany({
      where: { projectId },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async deleteProjectImage(
    adminId: string,
    projectId: string,
    imageId: string,
  ): Promise<{ deleted: true }> {
    const image = await this.prisma.projectImage.findFirst({
      where: { id: imageId, projectId },
    });
    if (!image) {
      throw new NotFoundException('Project image not found');
    }

    await this.prisma.projectImage.delete({ where: { id: imageId } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_PROJECT_IMAGE_DELETED',
      entityType: 'ProjectImage',
      entityId: imageId,
      metadata: { projectId },
    });

    return { deleted: true };
  }
}
