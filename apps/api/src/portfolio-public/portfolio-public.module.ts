import { Module } from '@nestjs/common';
import { PortfolioPublicController } from './portfolio-public.controller';
import { PortfolioPublicService } from './portfolio-public.service';

@Module({
  controllers: [PortfolioPublicController],
  providers: [PortfolioPublicService],
  exports: [PortfolioPublicService],
})
export class PortfolioPublicModule {}
