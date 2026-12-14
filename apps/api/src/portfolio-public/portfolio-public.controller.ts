import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListProjectsQueryDto } from './dto/list-projects.query.dto';
import {
  PortfolioPublicService,
  PublicBackgroundResponse,
  PublicProfileResponse,
  PublicProjectDetail,
  PublicProjectsListResponse,
  PublicSkillsResponse,
} from './portfolio-public.service';

@Controller('public')
export class PortfolioPublicController {
  constructor(private readonly portfolioPublicService: PortfolioPublicService) {}

  @Get('profile')
  getProfile(): Promise<PublicProfileResponse> {
    return this.portfolioPublicService.getPublicProfile();
  }

  @Get('skills')
  getSkills(): Promise<PublicSkillsResponse> {
    return this.portfolioPublicService.getPublicSkills();
  }

  @Get('projects')
  listProjects(@Query() query: ListProjectsQueryDto): Promise<PublicProjectsListResponse> {
    return this.portfolioPublicService.listPublicProjects(query);
  }

  @Get('projects/:slug')
  getProjectBySlug(@Param('slug') slug: string): Promise<PublicProjectDetail> {
    return this.portfolioPublicService.getPublicProjectBySlug(slug);
  }

  @Get('background')
  getBackground(): Promise<PublicBackgroundResponse> {
    return this.portfolioPublicService.getPublicBackground();
  }
}
