import { Controller, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('assessment')
@UseGuards(JwtAuthGuard)
export class AssessmentController {
    constructor(private readonly assessmentService: AssessmentService) { }

    @Post(':courseId/submit')
    async submit(@Param('courseId') courseId: string, @Body('answers') answers: any[], @Req() req: any) {
        return this.assessmentService.submitQuiz(req.user.userId, courseId, answers);
    }
}
