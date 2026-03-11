import { Controller, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('assessment')
@UseGuards(JwtAuthGuard)
export class AssessmentController {
    constructor(private readonly assessmentService: AssessmentService) { }

    @Post(':courseId/start')
    async startAttempt(@Param('courseId') courseId: string, @Req() req: any) {
        return this.assessmentService.startAttempt(req.user.userId, courseId);
    }

    @Post(':courseId/proctoring')
    async logProctoring(@Param('courseId') courseId: string, @Body() body: { attemptId: string, eventType: string, metadata?: any }, @Req() req: any) {
        return this.assessmentService.logProctoringEvent(req.user.userId, body.attemptId, body.eventType, body.metadata);
    }

    @Post(':courseId/submit')
    async submit(@Param('courseId') courseId: string, @Body() body: { attemptId: string, answers: any[] }, @Req() req: any) {
        return this.assessmentService.submitQuiz(req.user.userId, courseId, body.attemptId, body.answers);
    }
}
