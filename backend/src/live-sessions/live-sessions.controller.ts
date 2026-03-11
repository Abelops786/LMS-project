import { Controller, Get, Post, Body, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { LiveSessionsService } from './live-sessions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('live-sessions')
export class LiveSessionsController {
  constructor(private readonly liveSessionsService: LiveSessionsService) { }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Get()
  findAll() {
    return this.liveSessionsService.findAll();
  }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Post()
  create(@Body() createLiveSessionDto: any) {
    return this.liveSessionsService.create(createLiveSessionDto);
  }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Get('debug-setup')
  async debugSetup() {
      const { PrismaClient } = require('@prisma/client');
      const p = new PrismaClient();
      try {
          const student = await p.user.findFirst({ where: { email: 'student@demo.com' } });
          if (!student) return { error: 'Student not found' };

          const courses = await p.course.findMany();
          let added = 0;
          for (const course of courses) {
              const existing = await p.enrollment.findUnique({
                  where: { userId_courseId: { userId: student.id, courseId: course.id } }
              });
              if (!existing) {
                  await p.enrollment.create({
                      data: { userId: student.id, courseId: course.id, status: 'ENROLLED', progress: 0 }
                  });
                  added++;
              }
          }
          return { message: `Enrolled student@demo.com in ${added} new courses.` };
      } finally {
          await p.$disconnect();
      }
  }

  @Post('schedule')
  schedule(@Body() scheduleDto: any) {
    return this.liveSessionsService.scheduleMeeting(scheduleDto);
  }

  @Roles('ADMIN', 'INSTRUCTOR', 'STUDENT')
  @Get('batch/:batchId')
  findAllByBatch(@Param('batchId') batchId: string) {
    return this.liveSessionsService.findAllByBatch(batchId);
  }

  @Roles('ADMIN', 'INSTRUCTOR', 'STUDENT')
  @Get('my-sessions')
  getMySessions(@Request() req: any) {
    return this.liveSessionsService.getSessionsForStudent(req.user.userId);
  }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.liveSessionsService.findOne(id);
  }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Post(':id/sync')
  syncAttendance(@Param('id') id: string) {
    return this.liveSessionsService.syncAttendance(id);
  }

  @Roles('ADMIN', 'INSTRUCTOR')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.liveSessionsService.remove(id);
  }
}
