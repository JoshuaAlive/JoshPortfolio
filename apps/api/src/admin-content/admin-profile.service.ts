import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSocialLinkDto, UpdateProfileDto, UpdateSocialLinkDto } from './dto/profile.dto';

@Injectable()
export class AdminProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getProfile() {
    let profile = await this.prisma.profile.findFirst({
      orderBy: { createdAt: 'asc' },
      include: {
        socialLinks: {
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    if (!profile) {
      profile = await this.prisma.profile.create({
        data: {
          fullName: 'Joshua Omotosho',
          headline: 'Full-Stack Software Engineer',
          shortBio: 'Full-stack developer building reliable web applications.',
          bio: 'Update your biography from the admin dashboard.',
          isPublic: true,
        },
        include: {
          socialLinks: true,
        },
      });
    }

    return profile;
  }

  async updateProfile(adminId: string, dto: UpdateProfileDto) {
    const existing = await this.getProfile();
    const updated = await this.prisma.profile.update({
      where: { id: existing.id },
      data: {
        fullName: dto.fullName.trim(),
        headline: dto.headline.trim(),
        shortBio: dto.shortBio.trim(),
        bio: dto.bio.trim(),
        location: dto.location?.trim() || null,
        email: dto.email?.trim() || null,
        phone: dto.phone?.trim() || null,
        avatarUrl: dto.avatarUrl?.trim() || null,
        availabilityStatus: dto.availabilityStatus?.trim() || null,
        isPublic: dto.isPublic,
      },
      include: {
        socialLinks: {
          orderBy: { displayOrder: 'asc' },
        },
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_PROFILE_UPDATED',
      entityType: 'Profile',
      entityId: updated.id,
    });

    return updated;
  }

  async createSocialLink(adminId: string, dto: CreateSocialLinkDto) {
    const profile = await this.getProfile();
    const link = await this.prisma.socialLink.create({
      data: {
        profileId: profile.id,
        platform: dto.platform.trim(),
        label: dto.label.trim(),
        url: dto.url.trim(),
        icon: dto.icon?.trim() || dto.platform.trim().toLowerCase(),
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_SOCIAL_LINK_CREATED',
      entityType: 'SocialLink',
      entityId: link.id,
    });

    return link;
  }

  async updateSocialLink(adminId: string, id: string, dto: UpdateSocialLinkDto) {
    const existing = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Social link not found');
    }

    const updated = await this.prisma.socialLink.update({
      where: { id },
      data: {
        ...(dto.platform !== undefined ? { platform: dto.platform.trim() } : {}),
        ...(dto.label !== undefined ? { label: dto.label.trim() } : {}),
        ...(dto.url !== undefined ? { url: dto.url.trim() } : {}),
        ...(dto.icon !== undefined ? { icon: dto.icon?.trim() || null } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_SOCIAL_LINK_UPDATED',
      entityType: 'SocialLink',
      entityId: updated.id,
    });

    return updated;
  }

  async deleteSocialLink(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Social link not found');
    }

    await this.prisma.socialLink.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_SOCIAL_LINK_DELETED',
      entityType: 'SocialLink',
      entityId: id,
    });

    return { deleted: true };
  }
}
