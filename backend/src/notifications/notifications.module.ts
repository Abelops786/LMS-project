import { Module } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { PrismaService } from '../common/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [ConfigModule],
    controllers: [NotificationsController],
    providers: [NotificationsService, PrismaService, ConfigService],
    exports: [NotificationsService],
})
export class NotificationsModule { }
