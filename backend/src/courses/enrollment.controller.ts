import { Controller, Post, Param, UseGuards, Req } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('enrollment')
@UseGuards(JwtAuthGuard)
export class EnrollmentController {
    constructor(private readonly coursesService: CoursesService) { }

    @Post(':id')
    async enroll(@Param('id') courseId: string, @Req() req: any) {
        return this.coursesService.enroll(req.user.userId, courseId);
    }
}
