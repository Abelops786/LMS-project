import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AuditService {
    constructor(private prisma: PrismaService) { }

    async log(userId: string, data: {
        action: string;
        entityType: string;
        entityId?: string;
        changes?: any;
        metadata?: any;
    }) {
        try {
            return await this.prisma.auditLog.create({
                data: {
                    userId,
                    action: data.action,
                    entityType: data.entityType,
                    entityId: data.entityId,
                    changes: data.changes || {},
                    metadata: data.metadata || {},
                }
            });
        } catch (error) {
            console.error('[AuditService] Failed to record log:', error);
            // We don't throw here to avoid breaking the main operation if audit logging fails
        }
    }
}
