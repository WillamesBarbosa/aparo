import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { ValidationPipe } from '@nestjs/common';
import * as webpush from 'web-push';
import helmet from 'helmet';

async function bootstrap() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject =
    process.env.VAPID_SUBJECT || 'mailto:willamessilva1999@gmail.com';

  // Evita subir o servidor sem as keys
  if (!publicKey || !privateKey) {
    throw new Error(
      'Faltam VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY nas variáveis de ambiente.',
    );
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);

  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'aparo-front-eqwawoptr-willames-da-silva-barbosas-projects.vercel.app',
    ],
  });
  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
}

void bootstrap();
