import { Controller, Get, Post, Body, Patch, Param, Delete, Request, UseGuards, UnauthorizedException } from '@nestjs/common';
import { ExternalCertsService } from './external-certs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('external-certs')
export class ExternalCertsController {
    constructor(private readonly externalCertsService: ExternalCertsService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Request() req, @Body() body: any) {
        return this.externalCertsService.create(req.user.userId, body);
    }

    @UseGuards(JwtAuthGuard)
    @Get('my-certs')
    findMyCerts(@Request() req) {
        return this.externalCertsService.findByUser(req.user.userId);
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get('pending')
    findPending() {
        return this.externalCertsService.findAllPending();
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Get('all')
    findAll() {
        return this.externalCertsService.findAll();
    }

    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('ADMIN')
    @Patch(':id/status')
    updateStatus(@Param('id') id: string, @Body() body: { status: 'APPROVED' | 'REJECTED', comments?: string }) {
        return this.externalCertsService.updateStatus(id, body.status, body.comments);
    }

    @UseGuards(JwtAuthGuard)
    @Delete(':id')
    async delete(@Request() req, @Param('id') id: string) {
        // Find if this cert belongs to them
        const certs = await this.externalCertsService.findByUser(req.user.userId);
        if (!certs.some(c => c.id === id) && req.user.role !== 'ADMIN') {
            throw new UnauthorizedException('You can only delete your own certificates');
        }
        return this.externalCertsService.delete(id, req.user.userId);
    }
}
