import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service.js'; 

@Controller('api/ai') 
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('ask') 
  async askAssistant(@Body() body: { question: string }) {

    return this.aiService.askAi(body.question);
  }
}