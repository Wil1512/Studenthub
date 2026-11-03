import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ContentsModule } from './contents/contents.module.js';
import { AiModule } from './AI/ai.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { TasksService } from './tasks.service.js'; // Import du service de tâches
import { TicketsController } from './tickets/tickets.controller.js';

@Module({
  imports: [
    ScheduleModule.forRoot(), // Active le planificateur de tâches
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    ContentsModule,
    AiModule,
  ],
  controllers: [
    AppController,
    TicketsController
  ],
  providers: [
    AppService,
    TasksService, // Enregistrement du service de tâches automatiques
  ],
})
export class AppModule {}