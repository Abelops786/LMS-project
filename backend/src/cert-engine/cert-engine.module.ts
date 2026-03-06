import { Module } from '@nestjs/common';
import { CertService } from './cert.service';
import { CertProcessor } from './cert.processor';
import { CertController } from './cert.controller';
import { CertifyController } from './certify.controller';
import { VerifyController } from './verify.controller';
import { BullModule } from '@nestjs/bull';
import { PrismaModule } from '../common/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
    imports: [
        BullModule.registerQueue({
            name: 'certification',
        }),
        PrismaModule,
        NotificationsModule,
    ],
    controllers: [CertController, CertifyController, VerifyController],
    providers: [CertService, CertProcessor],
    exports: [CertService],
})
export class CertEngineModule { }
