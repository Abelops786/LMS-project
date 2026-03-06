import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableCors(); // <--- Enable CORS for Frontend
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix('api');

    const { httpAdapter } = app.get(HttpAdapterHost);
    app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)));

    await app.listen(3001);
    console.log(`Application is running on: http://localhost:3001`);
}
bootstrap();
