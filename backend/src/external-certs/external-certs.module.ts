import { Module } from '@nestjs/common';
import { ExternalCertsController } from './external-certs.controller';
import { ExternalCertsService } from './external-certs.service';
import { PrismaService } from '../common/prisma.service';

@Module({
    controllers: [ExternalCertsController],
    providers: [ExternalCertsService, PrismaService],
    exports: [ExternalCertsService],
})
export class ExternalCertsModule { }
