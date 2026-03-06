import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class NotificationsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, title: string, message: string, type: 'INFO' | 'SUCCESS' | 'ALERT' = 'INFO') {
        // 1. Persist notification to database target
        const notification = await this.prisma.notification.create({
            data: {
                userId,
                title,
                message,
                type,
            },
        });

        // 2. Simulate dispatching via Email or Push Service (Amazon SNS/SES, SendGrid, etc.)
        console.log(`[EXTERNAL DELIVERY MOCK] Dispatching ${type} Notification to user ${userId} => ${title}`);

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
