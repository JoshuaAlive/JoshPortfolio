import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import type { AuthenticatedAdmin } from '../auth/auth.types';
import { CurrentAdmin } from '../auth/decorators/current-admin.decorator';
import { AdminAuthGuard } from '../auth/guards/admin-auth.guard';
import { SyncGitHubDto, UpdateGitHubRepoDto } from './dto/github.dto';
import { GitHubService } from './github.service';

@Controller()
export class GitHubController {
  constructor(private readonly githubService: GitHubService) {}

  @Get('public/github/repositories')
  listPublicFeatured() {
    return this.githubService.listPublicFeaturedRepositories();
  }

  @Get('admin/github/repositories')
  @UseGuards(AdminAuthGuard)
  listAdminRepositories() {
    return this.githubService.listAdminRepositories();
  }

  @Post('admin/github/sync')
  @UseGuards(AdminAuthGuard)
  syncRepositories(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Body() dto: SyncGitHubDto,
  ) {
    return this.githubService.syncRepositories(admin.id, dto.username);
  }

  @Patch('admin/github/repositories/:id')
  @UseGuards(AdminAuthGuard)
  updateSelection(
    @CurrentAdmin() admin: AuthenticatedAdmin,
    @Param('id') id: string,
    @Body() dto: UpdateGitHubRepoDto,
  ) {
    return this.githubService.updateRepositorySelection(admin.id, id, dto);
  }
}
