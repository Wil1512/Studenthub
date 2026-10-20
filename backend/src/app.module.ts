import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ContentsModule } from './contents/contents.module.js';
import { AiModule } from './AI/ai.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    ContentsModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [AppService],
  
})
export class AppModule {}
