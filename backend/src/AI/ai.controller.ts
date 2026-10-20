import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('ask')
  async ask(@Body() body: { prompt: string; context_documents?: string[] }) {
    return this.aiService.askQuestion(body.prompt, body.context_documents);
  }
}