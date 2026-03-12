import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard, Roles } from '../auth/roles.guard';

@Controller('admin/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ReportingController {
    constructor(private readonly reportingService: ReportingService) { }

    @Get('batch/:id')
    async getBatchReport(
        @Param('id') batchId: string,
        @Query('format') format: 'pdf' | 'excel' = 'pdf'
    ) {
        const url = await this.reportingService.generateBatchReport(batchId, format);
        return { url };
    }

    @Get('analytics')
    async getAnalyticsData() {
        return this.reportingService.getPowerBiData();
    }
}
