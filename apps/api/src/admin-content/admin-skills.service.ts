import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../common/slug.util';
import { PrismaService } from '../prisma/prisma.service';
import {
  AdminSkillsQueryDto,
  CreateSkillCategoryDto,
  CreateSkillDto,
  UpdateSkillCategoryDto,
  UpdateSkillDto,
} from './dto/skills.dto';

@Injectable()
export class AdminSkillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listCategories() {
    return this.prisma.skillCategory.findMany({
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      include: {
        _count: { select: { skills: true } },
      },
    });
  }

  async createCategory(adminId: string, dto: CreateSkillCategoryDto) {
    const slug = slugify(dto.slug || dto.name);
    if (!slug) {
      throw new BadRequestException('Category slug cannot be empty');
    }

    try {
      const category = await this.prisma.skillCategory.create({
        data: {
          name: dto.name.trim(),
          slug,
          description: dto.description?.trim() || null,
          displayOrder: dto.displayOrder,
          isVisible: dto.isVisible,
        },
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_SKILL_CATEGORY_CREATED',
        entityType: 'SkillCategory',
        entityId: category.id,
      });

      return category;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A skill category with this name or slug already exists');
      }
      throw error;
    }
  }

  async updateCategory(adminId: string, id: string, dto: UpdateSkillCategoryDto) {
    const existing = await this.prisma.skillCategory.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Skill category not found');
    }

    try {
      const updated = await this.prisma.skillCategory.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
          ...(dto.description !== undefined ? { description: dto.description?.trim() || null } : {}),
          ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
          ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
        },
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_SKILL_CATEGORY_UPDATED',
        entityType: 'SkillCategory',
        entityId: updated.id,
      });

      return updated;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A skill category with this name or slug already exists');
      }
      throw error;
    }
  }

  async deleteCategory(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.skillCategory.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Skill category not found');
    }

    await this.prisma.skillCategory.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_SKILL_CATEGORY_DELETED',
      entityType: 'SkillCategory',
      entityId: id,
    });

    return { deleted: true };
  }

  async listSkills(query: AdminSkillsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;
    const search = query.search?.trim();

    const where: Prisma.SkillWhereInput = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { category: { name: { contains: search, mode: 'insensitive' } } },
          ],
        }
      : {};

    const [total, items] = await Promise.all([
      this.prisma.skill.count({ where }),
      this.prisma.skill.findMany({
        where,
        orderBy: [{ category: { displayOrder: 'asc' } }, { displayOrder: 'asc' }, { name: 'asc' }],
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async createSkill(adminId: string, dto: CreateSkillDto) {
    const slug = slugify(dto.slug || dto.name);
    if (!slug) {
      throw new BadRequestException('Skill slug cannot be empty');
    }

    try {
      const skill = await this.prisma.skill.create({
        data: {
          name: dto.name.trim(),
          slug,
          icon: dto.icon?.trim() || null,
          proficiency: dto.proficiency ?? null,
          isFeatured: dto.isFeatured,
          displayOrder: dto.displayOrder,
          isVisible: dto.isVisible,
          categoryId: dto.categoryId,
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_SKILL_CREATED',
        entityType: 'Skill',
        entityId: skill.id,
      });

      return skill;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A skill with this name or slug already exists');
      }
      throw error;
    }
  }

  async updateSkill(adminId: string, id: string, dto: UpdateSkillDto) {
    const existing = await this.prisma.skill.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Skill not found');
    }

    try {
      const updated = await this.prisma.skill.update({
        where: { id },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.slug !== undefined ? { slug: slugify(dto.slug) } : {}),
          ...(dto.icon !== undefined ? { icon: dto.icon?.trim() || null } : {}),
          ...(dto.proficiency !== undefined ? { proficiency: dto.proficiency } : {}),
          ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
          ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
          ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
          ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
        },
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      });

      await this.audit.log({
        adminId,
        action: 'ADMIN_SKILL_UPDATED',
        entityType: 'Skill',
        entityId: updated.id,
      });

      return updated;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('A skill with this name or slug already exists');
      }
      throw error;
    }
  }

  async deleteSkill(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.skill.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Skill not found');
    }

    await this.prisma.skill.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_SKILL_DELETED',
      entityType: 'Skill',
      entityId: id,
    });

    return { deleted: true };
  }
}
