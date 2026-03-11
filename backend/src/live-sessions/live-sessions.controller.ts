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
