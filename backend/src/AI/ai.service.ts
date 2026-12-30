import { HttpService } from '@nestjs/axios';

import { Injectable } from '@nestjs/common';

import { firstValueFrom } from 'rxjs';



@Injectable()

export class AiService {

  constructor(private readonly httpService: HttpService) {}



  async askAi(question: string) {

    try {

      // 1. Définir l'URL exacte de FastAPI

      const fastApiUrl = process.env.AI_SERVICE_URL ?? 'http://127.0.0.1:8000/api/ai/ask';



      // 2. Envoyer le payload attendu par FastAPI avec un timeout long (5 min)

      const response = await firstValueFrom(

        this.httpService.post(

          fastApiUrl,

          {

            question: question,

            context_docs: []

          },

          {

            timeout: 300000 // 5 minutes pour laisser le temps à Ollama

          }

        )

      );



      return response.data;

    } catch (error : any ) {

      console.error('Erreur lors de l\'appel à FastAPI :', error?.message);

      // En cas d'échec ou de timeout, fallback par défaut

      return {

        answer: "Désolé, je ne dispose d'aucune donnée officielle en base pour répondre à votre question. Veuillez contacter l'administration.",

        sources: [],

        has_sufficient_data: false

      };

    }

  }

} 
