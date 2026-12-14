import { Controller, Get } from '@nestjs/common';
import {
  PortfolioPublicService,
  PublicProfileResponse,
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
}
