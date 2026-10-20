import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly aiServiceUrl = process.env.AI_SERVICE_URL || 'http://ai-service:8000/api/ai/ask';

  async askQuestion(prompt: string, contextDocuments: string[] = []) {
    try {
      const response = await axios.post(this.aiServiceUrl, {
        prompt,
        context_documents: contextDocuments,
      });
      return response.data;
    } catch (error: any) {
      console.error('Erreur lors de la communication avec le microservice Python IA:', error.message);
      throw error;
    }
  }
}