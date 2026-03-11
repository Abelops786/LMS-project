import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { CoursesModule } from './courses/courses.module';
import { AssessmentModule } from './assessment/assessment.module';
import { CertEngineModule } from './cert-engine/cert-engine.module';
import { LessonsModule } from './lessons/lessons.module';
import { StorageModule } from './storage/storage.module';
import { AdminModule } from './admin/admin.module';
import { PrismaModule } from './common/prisma.module';
import { BullModule } from '@nestjs/bull';
import { VideoProcessorModule } from './video-processor/video-processor.module';
import { ExternalCertsModule } from './external-certs/external-certs.module';
import { LiveSessionsModule } from './live-sessions/live-sessions.module';
import { NotificationsModule } from './notifications/notifications.module';

import { AppController } from './app.controller';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        ServeStaticModule.forRoot({
            rootPath: join(process.cwd(), 'local-uploads'),
            serveRoot: '/local-uploads',
        }),
        BullModule.forRoot({
            redis: process.env.REDIS_URL || {
                host: 'localhost',
                port: 6379,
                maxRetriesPerRequest: 0,
                enableOfflineQueue: false,
                lazyConnect: true,
            },
        }),
        PrismaModule,
        AuthModule,
        CoursesModule,
        AssessmentModule,
        CertEngineModule,
        LessonsModule,
        StorageModule,
        AdminModule,
        VideoProcessorModule,
        ExternalCertsModule,
        LiveSessionsModule,
        NotificationsModule,
    ],
    controllers: [AppController],
    providers: [],
    exports: [],
})
export class AppModule { }
