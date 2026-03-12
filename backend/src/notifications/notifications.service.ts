import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ConfigService } from '@nestjs/config';
import { BrevoProvider } from './providers/brevo.provider';
import { TwilioProvider } from './providers/twilio.provider';
import { INotificationProvider } from './providers/provider.interface';

@Injectable()
export class NotificationsService {
    private emailProvider: INotificationProvider;
    private smsProvider: INotificationProvider;

    constructor(
        private prisma: PrismaService,
        private config: ConfigService
    ) {
        const brevoKey = this.config.get<string>('BREVO_API_KEY');
        const twilioSid = this.config.get<string>('TWILIO_ACCOUNT_SID');
        const twilioToken = this.config.get<string>('TWILIO_AUTH_TOKEN');
        const twilioFrom = this.config.get<string>('TWILIO_FROM_NUMBER');

        this.emailProvider = new BrevoProvider(brevoKey || '');
        this.smsProvider = new TwilioProvider(twilioSid || '', twilioToken || '', twilioFrom || '');
    }

    async create(userId: string, title: string, message: string, type: 'INFO' | 'SUCCESS' | 'ALERT' = 'INFO') {
        // 1. Persist notification to database (In-App)
        const notification = await this.prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
            },
        });

        // 2. Fetch user contact details
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { email: true } // extend if phone is added to schema
        });

        if (user) {
            const options = {
                userId,
                email: user.email,
                title,
                message
            };

            // 3. Dispatch via Email (Success/Alert types always get email)
            if (type === 'SUCCESS' || type === 'ALERT') {
                this.emailProvider.send(options).catch(err => console.error('[Notification Dispatch] Email Failed:', err));
            }

            // 4. Dispatch via SMS (Alerts only)
            if (type === 'ALERT') {
                this.smsProvider.send(options).catch(err => console.error('[Notification Dispatch] SMS Failed:', err));
            }
        }

        return notification;
    }

    async findAllForUser(userId: string) {
        return this.prisma.notification.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async markAsRead(id: string) {
        return this.prisma.notification.update({
            where: { id },
            data: { isRead: true },
        });
    }

    async markAllAsRead(userId: string) {
        return this.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: { isRead: true },
        });
    }
}
