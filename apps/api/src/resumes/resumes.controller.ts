import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import type { AuthenticatedAdmin } from '../auth/auth.types';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { MAX_RESUME_BYTES, ResumesService, type UploadedResumeFile } from './resumes.service';

@Controller()
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  // Public CV endpoints
  @Get('public/cv')
  async getPublicCv() {
    const resume = await this.resumesService.getActiveResumeMetadata();
    return { resume };
  }

  @Get('public/cv/file')
  async previewActiveCv(@Res() res: Response): Promise<void> {
    const file = await this.resumesService.getActiveResumeFile(false);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${file.fileName}"`);
    res.send(file.buffer);
  }

  @Get('public/cv/download')
  async downloadActiveCv(@Req() req: Request, @Res() res: Response): Promise<void> {
    const file = await this.resumesService.getActiveResumeFile(true, {
      referrer: req.headers.referer ?? null,
    });
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
    res.send(file.buffer);
  }

  // Admin CV management endpoints
  @Get('admin/resumes')
  @UseGuards(AdminAuthGuard)
  listResumes() {
    return this.resumesService.listAll();
  }

  @Post('admin/resumes/upload')
  @UseGuards(AdminAuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_RESUME_BYTES },
    }),
  )
  uploadResume(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @UploadedFile() file: UploadedResumeFile | undefined,
    @Body('title') title?: string,
    @Body('versionLabel') versionLabel?: string,
    @Body('activate') activate?: string,
  ) {
    return this.resumesService.uploadResume(admin.id, file, {
      title,
      versionLabel,
      activate: activate === 'true' ? true : activate === 'false' ? false : undefined,
    });
  }

  @Post('admin/resumes/:id/activate')
  @UseGuards(AdminAuthGuard)
  activateResume(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.resumesService.activateResume(admin.id, id);
  }

  @Delete('admin/resumes/:id')
  @UseGuards(AdminAuthGuard)
  deleteResume(@CurrentAdmin() admin: AuthenticatedAdmin, @Param('id') id: string) {
    return this.resumesService.deleteResume(admin.id, id);
  }
}
