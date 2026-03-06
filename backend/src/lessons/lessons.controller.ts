import { Controller, Get, Param, Post, Body, UseGuards, Request } from '@nestjs/common';
import { LessonsService } from './lessons.service';
// import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // Add if implemented

@Controller('lessons')
export class LessonsController {
    constructor(private readonly lessonsService: LessonsService) { }

    @Get(':id')
    async getLesson(@Param('id') id: string) {
        return this.lessonsService.findOne(id);
    }

    @Post(':id/engagement')
    async updateEngagement(
        @Param('id') id: string,
        @Body() body: { userId: string; position: number; speed: number; increment: number; isUnique: boolean }
    ) {
        return this.lessonsService.updateEngagement(body.userId, id, body);
    }

    @Post(':id/proctoring')
    async logProctoring(
        @Param('id') id: string,
        @Body() body: { userId: string; eventType: string; metadata?: any; attemptId?: string }
    ) {
        return this.lessonsService.logProctoring(body.userId, body.eventType, body.metadata, body.attemptId);
    }

    @Post(':id/complete')
    async completeLesson(@Param('id') id: string, @Body() body: { userId: string }) {
        return { success: true, lessonId: id, status: 'Completed' };
    }
}
