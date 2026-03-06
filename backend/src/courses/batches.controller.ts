import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { BatchesService } from './batches.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('batches')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BatchesController {
    constructor(private readonly batchesService: BatchesService) { }

    @Get()
    @Roles('ADMIN', 'INSTRUCTOR')
    async findAll() {
        return this.batchesService.findAll();
    }

    @Get('course/:courseId')
    async findByCourse(@Param('courseId') courseId: string) {
        return this.batchesService.findByCourse(courseId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return this.batchesService.getBatchDetails(id);
    }

    @Post()
    @Roles('ADMIN')
    async create(@Body() body: any) {
        return this.batchesService.create(body);
    }

    @Patch(':id')
    @Roles('ADMIN')
    async update(@Param('id') id: string, @Body() body: any) {
        return this.batchesService.update(id, body);
    }

    @Delete(':id')
    @Roles('ADMIN')
    async delete(@Param('id') id: string) {
        return this.batchesService.delete(id);
    }

    @Post('assign')
    @Roles('ADMIN')
    async assign(@Body() body: { enrollmentId: string, batchId: string }) {
        return this.batchesService.assignToBatch(body.enrollmentId, body.batchId);
    }
}
