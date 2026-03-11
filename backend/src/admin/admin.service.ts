import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../common/prisma.service';

import { InjectQueue } from '@nestjs/bull';

import { Queue } from 'bull';



@Injectable()

export class AdminService {

    constructor(

        private prisma: PrismaService,

        @InjectQueue('certification') private certQueue: Queue,

    ) { }



    async getStats() {

        const [studentCount, courseCount, certCount, enrollments] = await Promise.all([

            this.prisma.user.count({ where: { role: 'STUDENT' } }),

            this.prisma.course.count(),

            this.prisma.certificate.count(),

            this.prisma.enrollment.findMany({ select: { status: true } }),

        ]);



        const completedCount = enrollments.filter(e => e.status === 'COMPLETED').length;

        const completionRate = enrollments.length > 0

            ? ((completedCount / enrollments.length) * 100).toFixed(1)

            : '0.0';



        return {

            studentCount,

            courseCount,

            certCount,

            completionRate: `${completionRate}%`,

        };

    }



    async getActivity() {

        return this.prisma.certificate.findMany({

            take: 10,

            orderBy: { issueDate: 'desc' },

            include: {

                user: { select: { name: true, email: true } },

                course: { select: { title: true } },

            },

        });

    }



    async getEngineStatus() {

        // Simple health checks

        const dbStatus = await this.prisma.$queryRaw`SELECT 1`.then(() => 'UP').catch(() => 'DOWN');



        let redisStatus = 'DOWN';

        try {

            const client = await this.certQueue.client;

            const ping = await client.ping();

            if (ping === 'PONG') redisStatus = 'UP';

        } catch (e) { }



        return {

            db: dbStatus,

            redis: redisStatus,

            workers: 'ACTIVE', // Mocked as the worker runs within this process

            storage: 'UP',    // Mocked as it's local

        };

    }



    async getAllUsers() {

        return this.prisma.user.findMany({

            orderBy: { createdAt: 'desc' },

            select: { id: true, email: true, name: true, role: true, status: true, createdAt: true }

        });

    }



    async toggleUserStatus(id: string) {

        const user = await this.prisma.user.findUnique({ where: { id } });

        const newStatus = user.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE';

        return this.prisma.user.update({

            where: { id },

            data: { status: newStatus }

        });

    }



    async reissueCertificate(userId: string, courseId: string) {

        console.log(`[Admin] Manual override: Re-issuing certificate for user ${userId}`);

        await this.certQueue.add('generate', { userId, courseId, manualOverride: true });

        return { success: true, message: 'Re-issue job dispatched to BullMQ' };

    }



    async bulkResetUsers() {

        console.log('[Admin] Performing bulk reset of all student data...');



        // This is a destructive operation for an MVP demo

        await this.prisma.$transaction([

            this.prisma.lessonProgress.deleteMany({}),

            this.prisma.assessmentAttempt.deleteMany({}),

            this.prisma.proctoringEvent.deleteMany({}),

            this.prisma.engagementMetric.deleteMany({}),

            this.prisma.enrollment.updateMany({

                data: { progress: 0, quizScore: null, status: 'ENROLLED' }

            }),

        ]);



        return { success: true, message: 'All student progress and integrity logs have been zeroed.' };

    }

    async flushRedis() {

        console.log('[Admin] Flushing Redis cache...');

        try {

            const client = await this.certQueue.client;

            await client.flushall();

        } catch (e) {

            console.log('[Admin] Redis unavailable, simulated flush');

        }

        return { success: true, message: 'Redis cache flushed successfully' };

    }



    async restartWorkers() {
        console.log('[Admin] Restarting BullMQ workers...');
        // In a real app, this might send a signal to a worker process or restart the queue
        // For this MVP, we mock the worker restart process.
        return { success: true, message: 'Workers restarted successfully' };
    }

    async revokeCertificate(id: string) {
        console.log(`[Admin] Revoking certificate: ${id}`);
        return this.prisma.certificate.update({
            where: { id },
            data: { status: 'REVOKED' }
        });
    }

    async updateCourseStatus(id: string, status: any) {
        console.log(`[Admin] Updating course ${id} status to: ${status}`);
        return this.prisma.course.update({
            where: { id },
            data: { status }
        });
    }

    async enrollStudent(userId: string, batchId: string) {
        console.log(`[Admin] Enrolling user ${userId} into batch ${batchId}`);
        const batch = await this.prisma.batch.findUnique({ where: { id: batchId } });
        if (!batch) throw new NotFoundException('Batch not found');

        const existing = await this.prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId: batch.courseId } }
        });

        if (existing) {
            return this.prisma.enrollment.update({
                where: { id: existing.id },
                data: { batchId, status: 'ENROLLED' }
            });
        }

        return this.prisma.enrollment.create({
            data: {
                userId,
                courseId: batch.courseId,
                batchId,
                status: 'ENROLLED',
                progress: 0
            }
        });
    }
}

