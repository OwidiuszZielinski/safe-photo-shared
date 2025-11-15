import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const logger = new Logger('boot');
  const app = await NestFactory.create(AppModule);
  app.use(helmet());

  const config = new DocumentBuilder()
    .setTitle('Strange Drive')
    .setDescription('The Strange Drive API')
    .setVersion('1.0')
    .addBearerAuth({
      description: 'Keycloak Token',
      type: 'http',
      in: 'header',
      scheme: 'Bearer',
      bearerFormat: 'JWT',
    })

    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory);

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');

  logger.log(`Appplication listening on http://localhost:${port}`);
}
bootstrap();
