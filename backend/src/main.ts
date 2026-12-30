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
      /\.trycloudflare\.com$/,
      // Adresse du site en ligne (ex : https://mon-site.vercel.app)
      ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });
  
  await app.listen(process.env.PORT || 3000, '0.0.0.0');
}
await bootstrap();
