// courses.module.ts
import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { EnrollmentController } from './enrollment.controller';
import { BatchesService } from './batches.service';
import { BatchesController } from './batches.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [NotificationsModule],
    providers: [CoursesService, BatchesService],
    controllers: [CoursesController, EnrollmentController, BatchesController],
    exports: [CoursesService, BatchesService]
})
export class CoursesModule { }
