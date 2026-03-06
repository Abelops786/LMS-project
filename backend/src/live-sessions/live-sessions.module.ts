import { Module } from '@nestjs/common';
import { LiveSessionsService } from './live-sessions.service';
import { LiveSessionsController } from './live-sessions.controller';
import { PrismaService } from '../common/prisma.service';

@Module({
  controllers: [LiveSessionsController],
  providers: [LiveSessionsService, PrismaService],
})
export class LiveSessionsModule { }

