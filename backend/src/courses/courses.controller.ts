import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('courses')
export class CoursesController {
    constructor(private readonly coursesService: CoursesService) { }

    @Get()
    @UseGuards(JwtAuthGuard)
    async findAll(@Req() req: any) {
        return this.coursesService.findAll(req.user.role, req.user.userId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.coursesService.findOne(id);
    }

    @Get('progress/:id')
    @UseGuards(JwtAuthGuard)
    async getProgress(@Param('id') courseId: string, @Req() req: any) {
        return this.coursesService.getLessonProgress(req.user.userId, courseId);
    }

    @Post('lessons/:lessonId/complete')
    @UseGuards(JwtAuthGuard)
    async completeLesson(@Param('lessonId') lessonId: string, @Body('isCompleted') isCompleted: boolean, @Req() req: any) {
        return this.coursesService.toggleLessonProgress(req.user.userId, lessonId, isCompleted);
    }

    @Post(':id/enroll')
    async enroll(@Param('id') courseId: string, @Body('userId') userId: string) {
        return this.coursesService.enroll(userId, courseId);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    async create(@Body() body: any, @Req() req: any) {
        return this.coursesService.create({
            ...body,
            instructorId: req.user.userId
        });
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    async update(@Param('id') id: string, @Body() body: any) {
        return this.coursesService.update(id, body);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async remove(@Param('id') id: string) {
        return this.coursesService.remove(id);
    }

    @Post(':id/submit')
    @UseGuards(JwtAuthGuard)
    async submit(@Param('id') id: string) {
        return this.coursesService.submitForReview(id);
    }

    @Post(':id/modules')
    @UseGuards(JwtAuthGuard)
    async createModule(@Param('id') courseId: string, @Body() body: any) {
        return this.coursesService.createModule(courseId, body);
    }

    @Post('modules/:moduleId/lessons')
    @UseGuards(JwtAuthGuard)
    async createLesson(@Param('moduleId') moduleId: string, @Body() body: any) {
        return this.coursesService.createLesson(moduleId, body);
    }

    @Patch('lessons/:lessonId')
    @UseGuards(JwtAuthGuard)
    async updateLesson(@Param('lessonId') lessonId: string, @Body() body: any) {
        return this.coursesService.updateLesson(lessonId, body);
    }

    @Delete('lessons/:lessonId')
    @UseGuards(JwtAuthGuard)
    async deleteLesson(@Param('lessonId') lessonId: string) {
        return this.coursesService.deleteLesson(lessonId);
    }

    @Post('proctoring')
    @UseGuards(JwtAuthGuard)
    async recordProctoring(@Body() body: any, @Req() req: any) {
        return this.coursesService.recordProctoringEvent(req.user.userId, body);
    }
}
