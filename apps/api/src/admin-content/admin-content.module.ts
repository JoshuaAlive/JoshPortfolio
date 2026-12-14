import { Module } from '@nestjs/common';
import { AdminBackgroundService } from './admin-background.service';
import { AdminContentController } from './admin-content.controller';
import { AdminProfileService } from './admin-profile.service';
import { AdminProjectsService } from './admin-projects.service';
import { AdminSkillsService } from './admin-skills.service';

@Module({
  controllers: [AdminContentController],
  providers: [
    AdminProfileService,
    AdminSkillsService,
    AdminProjectsService,
    AdminBackgroundService,
  ],
  exports: [
    AdminProfileService,
    AdminSkillsService,
    AdminProjectsService,
    AdminBackgroundService,
  ],
})
export class AdminContentModule {}
