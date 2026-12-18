import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProjectStatus } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { AuthenticatedAdmin } from '../auth/auth.types';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { AdminBackgroundService } from './admin-background.service';
import { AdminProfileService } from './admin-profile.service';
import { AdminProjectsService } from './admin-projects.service';
import { AdminSkillsService } from './admin-skills.service';
import {
  UpsertCertificationDto,
  UpsertEducationDto,
  UpsertExperienceDto,
  UpsertRecommendationDto,
} from './dto/background.dto';
import { CreateSocialLinkDto, UpdateProfileDto, UpdateSocialLinkDto } from './dto/profile.dto';
import {
  AddProjectImageDto,
  AdminListProjectsQueryDto,
  CreateProjectDto,
  ReorderProjectImagesDto,
  UpdateProjectDto,
} from './dto/projects.dto';
import {
  AdminSkillsQueryDto,
  CreateSkillCategoryDto,
  CreateSkillDto,
  UpdateSkillCategoryDto,
  UpdateSkillDto,
} from './dto/skills.dto';

interface UploadedImageFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const ALLOWED_CERTIFICATE_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

@Controller('admin')
@UseGuards(AdminAuthGuard)
export class AdminContentController {
  constructor(
    private readonly profileService: AdminProfileService,
    private readonly skillsService: AdminSkillsService,
    private readonly projectsService: AdminProjectsService,
    private readonly backgroundService: AdminBackgroundService,
    private readonly config: ConfigService,
  ) {}

  // Profile & Social Links
  @Get('profile')
  getProfile() {
    return this.profileService.getProfile();
  }

  @Put('profile')
  updateProfile(@CurrentAdmin() admin: AuthenticatedAdmin, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateProfile(admin.id, dto);
  }

  @Post('social-links')
  createSocialLink(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: CreateSocialLinkDto,
  ) {
    return this.profileService.createSocialLink(admin.id, dto);
  }

  @Patch('social-links/:id')
  updateSocialLink(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpdateSocialLinkDto,
  ) {
    return this.profileService.updateSocialLink(admin.id, id, dto);
  }

  @Delete('social-links/:id')
  deleteSocialLink(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.profileService.deleteSocialLink(admin.id, id);
  }

  // Skill Categories & Skills
  @Get('skill-categories')
  listSkillCategories() {
    return this.skillsService.listCategories();
  }

  @Post('skill-categories')
  createSkillCategory(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: CreateSkillCategoryDto,
  ) {
    return this.skillsService.createCategory(admin.id, dto);
  }

  @Patch('skill-categories/:id')
  updateSkillCategory(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpdateSkillCategoryDto,
  ) {
    return this.skillsService.updateCategory(admin.id, id, dto);
  }

  @Delete('skill-categories/:id')
  deleteSkillCategory(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.skillsService.deleteCategory(admin.id, id);
  }

  @Get('skills')
  listSkills(@Query() query: AdminSkillsQueryDto) {
    return this.skillsService.listSkills(query);
  }

  @Post('skills')
  createSkill(@CurrentAdmin() admin: AuthenticatedAdmin, @Body() dto: CreateSkillDto) {
    return this.skillsService.createSkill(admin.id, dto);
  }

  @Patch('skills/:id')
  updateSkill(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpdateSkillDto,
  ) {
    return this.skillsService.updateSkill(admin.id, id, dto);
  }

  @Delete('skills/:id')
  deleteSkill(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.skillsService.deleteSkill(admin.id, id);
  }

  // Projects & Images
  @Get('project-categories')
  listProjectCategories() {
    return this.projectsService.listProjectCategories();
  }

  @Get('projects')
  listProjects(@Query() query: AdminListProjectsQueryDto) {
    return this.projectsService.listProjects(query);
  }

  @Get('projects/:id')
  getProject(@Param('id') id: string) {
    return this.projectsService.getProjectById(id);
  }

  @Post('projects')
  createProject(@CurrentAdmin() admin: AuthenticatedAdmin, @Body() dto: CreateProjectDto) {
    return this.projectsService.createProject(admin.id, dto);
  }

  @Patch('projects/:id')
  updateProject(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
  ) {
    return this.projectsService.updateProject(admin.id, id, dto);
  }

  @Post('projects/:id/publish')
  publishProject(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.projectsService.updateProjectStatus(admin.id, id, ProjectStatus.PUBLISHED);
  }

  @Post('projects/:id/archive')
  archiveProject(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.projectsService.updateProjectStatus(admin.id, id, ProjectStatus.ARCHIVED);
  }

  @Post('projects/:id/draft')
  moveProjectToDraft(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.projectsService.updateProjectStatus(admin.id, id, ProjectStatus.DRAFT);
  }

  @Delete('projects/:id')
  deleteProject(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.projectsService.deleteProject(admin.id, id);
  }

  @Post('projects/:id/images')
  addProjectImage(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') projectId: string,
    @Body() dto: AddProjectImageDto,
  ) {
    return this.projectsService.addProjectImage(admin.id, projectId, dto);
  }

  @Post('projects/:id/images/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  async uploadProjectImage(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') projectId: string,
    @UploadedFile() file: UploadedImageFile | undefined,
    @Body('altText') altText?: string,
    @Body('caption') caption?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Only PNG, JPEG, WebP, and GIF images are allowed');
    }

    if (file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('Image file must be 5MB or smaller');
    }

    const uploadsDir = join(process.cwd(), 'uploads', 'projects');
    mkdirSync(uploadsDir, { recursive: true });

    const extension = extname(file.originalname).toLowerCase() || '.png';
    const filename = `${Date.now()}-${randomBytes(8).toString('hex')}${extension}`;
    writeFileSync(join(uploadsDir, filename), file.buffer);

    const port = this.config.get<string>('PORT') ?? '4000';
    const apiBaseUrl =
      this.config.get<string>('API_PUBLIC_URL') ?? `http://localhost:${port}`;
    const url = `${apiBaseUrl}/uploads/projects/${filename}`;

    return this.projectsService.addProjectImage(admin.id, projectId, {
      url,
      altText: altText ?? file.originalname,
      caption,
    });
  }

  @Put('projects/:id/images/reorder')
  reorderProjectImages(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') projectId: string,
    @Body() dto: ReorderProjectImagesDto,
  ) {
    return this.projectsService.reorderProjectImages(admin.id, projectId, dto.imageIds);
  }

  @Post('projects/:id/images/:imageId/cover')
  setCoverImage(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') projectId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.projectsService.setCoverImage(admin.id, projectId, imageId);
  }

  @Delete('projects/:id/images/:imageId')
  deleteProjectImage(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') projectId: string,
    @Param('imageId') imageId: string,
  ) {
    return this.projectsService.deleteProjectImage(admin.id, projectId, imageId);
  }

  // Experience
  @Get('experience')
  listExperiences() {
    return this.backgroundService.listExperiences();
  }

  @Post('experience')
  createExperience(@CurrentAdmin() admin: AuthenticatedAdmin, @Body() dto: UpsertExperienceDto) {
    return this.backgroundService.createExperience(admin.id, dto);
  }

  @Put('experience/:id')
  updateExperience(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpsertExperienceDto,
  ) {
    return this.backgroundService.updateExperience(admin.id, id, dto);
  }

  @Delete('experience/:id')
  deleteExperience(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.backgroundService.deleteExperience(admin.id, id);
  }

  // Education
  @Get('education')
  listEducations() {
    return this.backgroundService.listEducations();
  }

  @Post('education')
  createEducation(@CurrentAdmin() admin: AuthenticatedAdmin, @Body() dto: UpsertEducationDto) {
    return this.backgroundService.createEducation(admin.id, dto);
  }

  @Put('education/:id')
  updateEducation(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpsertEducationDto,
  ) {
    return this.backgroundService.updateEducation(admin.id, id, dto);
  }

  @Delete('education/:id')
  deleteEducation(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.backgroundService.deleteEducation(admin.id, id);
  }

  // Certifications
  @Get('certifications')
  listCertifications() {
    return this.backgroundService.listCertifications();
  }

  @Post('certifications')
  createCertification(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: UpsertCertificationDto,
  ) {
    return this.backgroundService.createCertification(admin.id, dto);
  }

  @Put('certifications/:id')
  updateCertification(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpsertCertificationDto,
  ) {
    return this.backgroundService.updateCertification(admin.id, id, dto);
  }

  @Delete('certifications/:id')
  deleteCertification(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.backgroundService.deleteCertification(admin.id, id);
  }

  private async uploadDocumentFile(
    folderName: 'certifications' | 'recommendations',
    file: UploadedImageFile | undefined,
  ): Promise<{ url: string }> {
    if (!file) {
      throw new BadRequestException('Document file is required');
    }

    if (!ALLOWED_CERTIFICATE_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException('Only PDF, PNG, JPEG, or WebP files are allowed');
    }

    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
      throw new BadRequestException('File must be 5 MB or smaller');
    }

    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME')?.trim();
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY')?.trim();
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET')?.trim();

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const folder = `josh-portfolio/${folderName}`;
      const publicId = `${Date.now()}-${randomBytes(8).toString('hex')}`;
      const signatureBase = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
      const signature = createHash('sha1').update(signatureBase).digest('hex');

      const form = new FormData();
      form.append(
        'file',
        new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }),
        file.originalname,
      );
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('folder', folder);
      form.append('public_id', publicId);
      form.append('signature', signature);

      const resourceType = file.mimetype === 'application/pdf' ? 'raw' : 'image';
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`,
        { method: 'POST', body: form },
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new BadRequestException(`Cloud storage upload failed: ${errorText}`);
      }

      const payload = (await response.json()) as { secure_url?: string };
      if (!payload.secure_url) {
        throw new BadRequestException('Cloud storage did not return a secure URL');
      }
      return { url: payload.secure_url };
    }

    const uploadsDir = join(process.cwd(), 'uploads', folderName);
    mkdirSync(uploadsDir, { recursive: true });

    const extension =
      extname(file.originalname).toLowerCase() ||
      (file.mimetype === 'application/pdf' ? '.pdf' : '.png');
    const filename = `${Date.now()}-${randomBytes(8).toString('hex')}${extension}`;
    writeFileSync(join(uploadsDir, filename), file.buffer);

    const port = this.config.get<string>('PORT') ?? '4000';
    const apiBaseUrl =
      this.config.get<string>('API_PUBLIC_URL') ?? `http://localhost:${port}`;
    return { url: `${apiBaseUrl}/uploads/${folderName}/${filename}` };
  }

  @Post('certifications/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  uploadCertificateFile(@UploadedFile() file: UploadedImageFile | undefined) {
    return this.uploadDocumentFile('certifications', file);
  }

  // Recommendations
  @Get('recommendations')
  listRecommendations() {
    return this.backgroundService.listRecommendations();
  }

  @Post('recommendations')
  createRecommendation(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: UpsertRecommendationDto,
  ) {
    return this.backgroundService.createRecommendation(admin.id, dto);
  }

  @Put('recommendations/:id')
  updateRecommendation(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpsertRecommendationDto,
  ) {
    return this.backgroundService.updateRecommendation(admin.id, id, dto);
  }

  @Delete('recommendations/:id')
  deleteRecommendation(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.backgroundService.deleteRecommendation(admin.id, id);
  }

  @Post('recommendations/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES },
    }),
  )
  uploadRecommendationFile(@UploadedFile() file: UploadedImageFile | undefined) {
    return this.uploadDocumentFile('recommendations', file);
  }
}
