import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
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
    async toggleStatus(@Param('id') id: string) {
        return this.adminService.toggleUserStatus(id);
    }

    @Post('certificates/reissue')
    async reissue(@Body() body: { userId: string, courseId: string }) {
        return this.adminService.reissueCertificate(body.userId, body.courseId);
    }

    @Post('certificates/:id/revoke')
    async revoke(@Param('id') id: string) {
        return this.adminService.revokeCertificate(id);
    }

    @Post('users/bulk-reset')
    async bulkReset() {
        return this.adminService.bulkResetUsers();
    }

    @Post('engine/flush-redis')
    async flushRedis() {
        return this.adminService.flushRedis();
    }

    @Post('engine/restart-workers')
    async restartWorkers() {
        return this.adminService.restartWorkers();
    }

    @Post('courses/:id/status')
    async updateCourseStatus(@Param('id') id: string, @Body('status') status: string) {
        return this.adminService.updateCourseStatus(id, status);
    }

    @Post('enrollments')
    async enrollStudent(@Body() body: { userId: string, batchId: string }) {
        return this.adminService.enrollStudent(body.userId, body.batchId);
    }
}
