import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('');
  const port = process.env.PORT || 3002;
  await app.listen(port);
  console.log(`Machine service listening on ${port}`);
}
bootstrap();
