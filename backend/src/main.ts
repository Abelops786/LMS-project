import { NestFactory, HttpAdapterHost } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableCors({
        origin: function (origin, callback) {
            // Allow any origin
            callback(null, true);
        },
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });
    app.useGlobalPipes(new ValidationPipe());
    app.setGlobalPrefix('api');

    // Add health check
    const httpAdapter = app.get(HttpAdapterHost).httpAdapter;
    httpAdapter.get('/', (req, res) => res.send('Digitalminds API is Online 🚀'));
    app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)));

    const port = process.env.PORT || 3001;
    await app.listen(port, '0.0.0.0'); // Listen on all interfaces
    console.log(`🚀 Backend is LIVE on port: ${port}`);
    console.log(`👉 Healthy at: http://localhost:${port}/api`);
}
bootstrap();
