import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { LocalSearchService } from './local-search.service.js';

@Module({
  imports: [HttpModule],
  controllers: [AiController],
  providers: [AiService, LocalSearchService],
})
export class AiModule {}
