import { Body, Controller, Post, UsePipes, ValidationPipe } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { AskDto } from './ai.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('ask')
  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  async askAssistant(@Body() body: AskDto) {
    return this.aiService.askAi(body.question);
  }
}
