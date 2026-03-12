import { Controller, Get, Post, Body, Param, UseGuards, Req } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'REVIEWER')
export class AdminController {
    constructor(private readonly adminService: AdminService) { }

    @Get('stats')
    async getStats() {
        return this.adminService.getStats();
    }

    @Get('activity')
    async getActivity() {
        return this.adminService.getActivity();
    }

    @Get('health')
    async getHealth() {
        return this.adminService.getEngineStatus();
    }

    @Get('users')
    async getUsers() {
        return this.adminService.getAllUsers();
    }

    @Post('users/:id/status')
    async toggleStatus(@Param('id') id: string, @Req() req: any) {
        return this.adminService.toggleUserStatus(id, req.user.userId);
    }

    @Post('certificates/reissue')
    async reissue(@Body() body: { userId: string, courseId: string }, @Req() req: any) {
        return this.adminService.reissueCertificate(body.userId, body.courseId, req.user.userId);
    }

    @Post('certificates/:id/revoke')
    async revoke(@Param('id') id: string, @Req() req: any) {
        return this.adminService.revokeCertificate(id, req.user.userId);
    }

    @Post('users/bulk-reset')
    async bulkReset(@Req() req: any) {
        return this.adminService.bulkResetUsers(req.user.userId);
    }

    @Post('engine/flush-redis')
    async flushRedis(@Req() req: any) {
        return this.adminService.flushRedis(req.user.userId);
    }

    @Post('engine/restart-workers')
    async restartWorkers() {
        return this.adminService.restartWorkers();
    }

    @Post('courses/:id/status')
    async updateCourseStatus(@Param('id') id: string, @Body('status') status: string, @Req() req: any) {
        return this.adminService.updateCourseStatus(id, status, req.user.userId);
    }

    @Post('courses/:id/approve')
    async approveCourse(@Param('id') id: string) {
        return this.adminService.approveCourse(id);
    }

    @Post('courses/:id/reject')
    async rejectCourse(@Param('id') id: string) {
        return this.adminService.rejectCourse(id);
    }

    @Post('enrollments')
    async enrollStudent(@Body() body: { userId: string, batchId: string }, @Req() req: any) {
        return this.adminService.enrollStudent(body.userId, body.batchId, req.user.userId);
    }
}
