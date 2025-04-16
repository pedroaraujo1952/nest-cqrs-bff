import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from './logger/winston.logger';

async function bootstrap() {
  const logger = new Logger().createLogger();

  const app = await NestFactory.create(AppModule, {
    logger,
  });

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  app.enableVersioning({
    type: VersioningType.URI,
  });

  const swagger = new DocumentBuilder()
    .setTitle('@mottu/bff')
    .setVersion('1.0')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, swagger);
  SwaggerModule.setup('api', app, documentFactory);

  const config = app.get(ConfigService);

  await app.listen(config.get('PORT') ?? 3000);
}
bootstrap();
