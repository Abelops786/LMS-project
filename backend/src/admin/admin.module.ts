import { Module } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { ReportingService } from './reporting.service';
import { ReportingController } from './reporting.controller';
import { BullModule } from '@nestjs/bull';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'certification',
        }),
    ],
    controllers: [AdminController, ReportingController],
    providers: [AdminService, ReportingService],
})
export class AdminModule { }
