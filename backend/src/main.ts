import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //toutes les routes commenceront par /api
  app.setGlobalPrefix('api');

  // Activer le CORS pour autoriser le frontend React
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'https://inclusion-joseph-antique-remarkable.trycloudflare.com',
      '.trycloudflare.com'
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  
  await app.listen(process.env.PORT || 3000, '0.0.0.0');
}
await bootstrap();
