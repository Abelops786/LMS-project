import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('admin/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ReportingController {
    constructor(private readonly reportingService: ReportingService) { }

    @Get('batch/:id')
    async getBatchReport(@Param('id') batchId: string) {
        const url = await this.reportingService.generateBatchReport(batchId);
        return { url };
    }
}
