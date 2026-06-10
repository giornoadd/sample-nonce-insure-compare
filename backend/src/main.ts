import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { NonceRotationInterceptor } from './common/interceptors/nonce-rotation.interceptor';
import { NonceExceptionFilter } from './common/filters/nonce-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable cookie parsing
  app.use(cookieParser());

  // Enable CORS for Next.js frontend
  app.enableCors({
    origin: ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  });

  // Enable validation pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable global interceptor and exception filter for unified nonce rotation
  app.useGlobalInterceptors(new NonceRotationInterceptor());
  app.useGlobalFilters(new NonceExceptionFilter());

  const port = 3001;
  await app.listen(port);
  logger.log(`🚀 NestJS backend running on http://localhost:${port}`);
  logger.log(`📋 Session init: http://localhost:${port}/api/session/init`);
  logger.log(`📋 Debug sessions: http://localhost:${port}/api/session/debug`);
  logger.log(`📋 Form submit: POST http://localhost:${port}/api/form/submit`);
}

bootstrap();
