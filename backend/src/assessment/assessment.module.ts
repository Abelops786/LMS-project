import { Module } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { AssessmentController } from './assessment.controller';
import { BullModule } from '@nestjs/bull';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'certification',
        }),
    ],
    providers: [AssessmentService],
    controllers: [AssessmentController],
})
export class AssessmentModule { }
