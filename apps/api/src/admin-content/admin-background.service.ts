import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  UpsertCertificationDto,
  UpsertEducationDto,
  UpsertExperienceDto,
  UpsertRecommendationDto,
} from './dto/background.dto';

@Injectable()
export class AdminBackgroundService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  // Experience
  listExperiences() {
    return this.prisma.experience.findMany({
      orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
    });
  }

  async createExperience(adminId: string, dto: UpsertExperienceDto) {
    const created = await this.prisma.experience.create({
      data: {
        company: dto.company.trim(),
        role: dto.role.trim(),
        location: dto.location?.trim() || null,
        employmentType: dto.employmentType?.trim() || null,
        startDate: new Date(dto.startDate),
        endDate: dto.isCurrent || !dto.endDate ? null : new Date(dto.endDate),
        isCurrent: dto.isCurrent,
        description: dto.description?.trim() || null,
        responsibilities: dto.responsibilities?.map((s) => s.trim()).filter(Boolean) ?? [],
        achievements: dto.achievements?.map((s) => s.trim()).filter(Boolean) ?? [],
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_EXPERIENCE_CREATED',
      entityType: 'Experience',
      entityId: created.id,
    });

    return created;
  }

  async updateExperience(adminId: string, id: string, dto: UpsertExperienceDto) {
    const existing = await this.prisma.experience.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Experience record not found');
    }

    const updated = await this.prisma.experience.update({
      where: { id },
      data: {
        company: dto.company.trim(),
        role: dto.role.trim(),
        location: dto.location?.trim() || null,
        employmentType: dto.employmentType?.trim() || null,
        startDate: new Date(dto.startDate),
        endDate: dto.isCurrent || !dto.endDate ? null : new Date(dto.endDate),
        isCurrent: dto.isCurrent,
        description: dto.description?.trim() || null,
        responsibilities: dto.responsibilities?.map((s) => s.trim()).filter(Boolean) ?? [],
        achievements: dto.achievements?.map((s) => s.trim()).filter(Boolean) ?? [],
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_EXPERIENCE_UPDATED',
      entityType: 'Experience',
      entityId: updated.id,
    });

    return updated;
  }

  async deleteExperience(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.experience.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Experience record not found');
    }

    await this.prisma.experience.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_EXPERIENCE_DELETED',
      entityType: 'Experience',
      entityId: id,
    });

    return { deleted: true };
  }

  // Education
  listEducations() {
    return this.prisma.education.findMany({
      orderBy: [{ displayOrder: 'asc' }, { startDate: 'desc' }],
    });
  }

  async createEducation(adminId: string, dto: UpsertEducationDto) {
    const created = await this.prisma.education.create({
      data: {
        institution: dto.institution.trim(),
        qualification: dto.qualification.trim(),
        fieldOfStudy: dto.fieldOfStudy?.trim() || null,
        location: dto.location?.trim() || null,
        startDate: new Date(dto.startDate),
        endDate: dto.isCurrent || !dto.endDate ? null : new Date(dto.endDate),
        isCurrent: dto.isCurrent,
        grade: dto.grade?.trim() || null,
        description: dto.description?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_EDUCATION_CREATED',
      entityType: 'Education',
      entityId: created.id,
    });

    return created;
  }

  async updateEducation(adminId: string, id: string, dto: UpsertEducationDto) {
    const existing = await this.prisma.education.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Education record not found');
    }

    const updated = await this.prisma.education.update({
      where: { id },
      data: {
        institution: dto.institution.trim(),
        qualification: dto.qualification.trim(),
        fieldOfStudy: dto.fieldOfStudy?.trim() || null,
        location: dto.location?.trim() || null,
        startDate: new Date(dto.startDate),
        endDate: dto.isCurrent || !dto.endDate ? null : new Date(dto.endDate),
        isCurrent: dto.isCurrent,
        grade: dto.grade?.trim() || null,
        description: dto.description?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_EDUCATION_UPDATED',
      entityType: 'Education',
      entityId: updated.id,
    });

    return updated;
  }

  async deleteEducation(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.education.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Education record not found');
    }

    await this.prisma.education.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_EDUCATION_DELETED',
      entityType: 'Education',
      entityId: id,
    });

    return { deleted: true };
  }

  // Certifications
  listCertifications() {
    return this.prisma.certification.findMany({
      orderBy: [{ displayOrder: 'asc' }, { issueDate: 'desc' }],
    });
  }

  async createCertification(adminId: string, dto: UpsertCertificationDto) {
    const created = await this.prisma.certification.create({
      data: {
        name: dto.name.trim(),
        issuer: dto.issuer.trim(),
        issueDate: new Date(dto.issueDate),
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        credentialId: dto.credentialId?.trim() || null,
        credentialUrl: dto.credentialUrl?.trim() || null,
        fileUrl: dto.fileUrl?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_CERTIFICATION_CREATED',
      entityType: 'Certification',
      entityId: created.id,
    });

    return created;
  }

  async updateCertification(adminId: string, id: string, dto: UpsertCertificationDto) {
    const existing = await this.prisma.certification.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Certification record not found');
    }

    const updated = await this.prisma.certification.update({
      where: { id },
      data: {
        name: dto.name.trim(),
        issuer: dto.issuer.trim(),
        issueDate: new Date(dto.issueDate),
        expiryDate: dto.expiryDate ? new Date(dto.expiryDate) : null,
        credentialId: dto.credentialId?.trim() || null,
        credentialUrl: dto.credentialUrl?.trim() || null,
        fileUrl: dto.fileUrl?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_CERTIFICATION_UPDATED',
      entityType: 'Certification',
      entityId: updated.id,
    });

    return updated;
  }

  async deleteCertification(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.certification.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Certification record not found');
    }

    await this.prisma.certification.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_CERTIFICATION_DELETED',
      entityType: 'Certification',
      entityId: id,
    });

    return { deleted: true };
  }

  // Recommendations
  listRecommendations() {
    return this.prisma.recommendation.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async createRecommendation(adminId: string, dto: UpsertRecommendationDto) {
    const created = await this.prisma.recommendation.create({
      data: {
        authorName: dto.authorName.trim(),
        authorRole: dto.authorRole?.trim() || null,
        company: dto.company?.trim() || null,
        relationship: dto.relationship?.trim() || null,
        content: dto.content?.trim() || null,
        authorUrl: dto.authorUrl?.trim() || null,
        fileUrl: dto.fileUrl?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_RECOMMENDATION_CREATED',
      entityType: 'Recommendation',
      entityId: created.id,
    });

    return created;
  }

  async updateRecommendation(adminId: string, id: string, dto: UpsertRecommendationDto) {
    const existing = await this.prisma.recommendation.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Recommendation record not found');
    }

    const updated = await this.prisma.recommendation.update({
      where: { id },
      data: {
        authorName: dto.authorName.trim(),
        authorRole: dto.authorRole?.trim() || null,
        company: dto.company?.trim() || null,
        relationship: dto.relationship?.trim() || null,
        content: dto.content?.trim() || null,
        authorUrl: dto.authorUrl?.trim() || null,
        fileUrl: dto.fileUrl?.trim() || null,
        displayOrder: dto.displayOrder,
        isVisible: dto.isVisible,
      },
    });

    await this.audit.log({
      adminId,
      action: 'ADMIN_RECOMMENDATION_UPDATED',
      entityType: 'Recommendation',
      entityId: updated.id,
    });

    return updated;
  }

  async deleteRecommendation(adminId: string, id: string): Promise<{ deleted: true }> {
    const existing = await this.prisma.recommendation.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Recommendation record not found');
    }

    await this.prisma.recommendation.delete({ where: { id } });
    await this.audit.log({
      adminId,
      action: 'ADMIN_RECOMMENDATION_DELETED',
      entityType: 'Recommendation',
      entityId: id,
    });

    return { deleted: true };
  }
}
