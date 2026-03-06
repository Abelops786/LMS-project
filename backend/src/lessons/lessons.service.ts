import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class LessonsService {
    constructor(private prisma: PrismaService) { }

    async findOne(id: string) {
        return this.prisma.lesson.findUnique({
            where: { id },
        });
    }

    async updateEngagement(userId: string, lessonId: string, data: {
        position: number;
        speed: number;
        increment: number;
        isUnique: boolean;
    }) {
        const metric = await this.prisma.engagementMetric.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            create: {
                userId,
                lessonId,
                uniqueSeconds: data.isUnique ? data.increment : 0,
                totalSeconds: data.increment,
                lastPlaybackSpeed: data.speed,
                lastPosition: Math.round(data.position)
            },
            update: {
                uniqueSeconds: { increment: data.isUnique ? data.increment : 0 },
                totalSeconds: { increment: data.increment },
                lastPlaybackSpeed: data.speed,
                lastPosition: Math.round(data.position)
            }
        });

        // Recalculate engagement score for the lesson progress
        const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
        if (lesson && lesson.duration > 0) {
            const penaltyFactor = data.speed > 1.5 ? (1.5 / data.speed) : 1.0;
            const score = Math.min(100, (metric.uniqueSeconds / lesson.duration) * 100 * penaltyFactor);

            await this.prisma.lessonProgress.upsert({
                where: { userId_lessonId: { userId, lessonId } },
                create: { userId, lessonId, engagementScore: score },
                update: { engagementScore: score }
            });
        }

        return metric;
    }

    async logProctoring(userId: string, eventType: string, metadata: any, attemptId?: string) {
        return this.prisma.proctoringEvent.create({
            data: {
                userId,
                eventType,
                metadata,
                attemptId
            }
        });
    }

    async checkAccess(userId: string, lessonId: string) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: { module: { include: { course: true } } }
        });

        if (!lesson) throw new ForbiddenException('Lesson not found');

        // Logic Moat: Check if enrolled
        const enrollment = await this.prisma.enrollment.findFirst({
            where: { userId, courseId: lesson.module.courseId }
        });

        if (!enrollment) throw new ForbiddenException('Not enrolled in this course');

        // Optional: Check engagement of previous lessons if strict sequencing is enabled
        return lesson;
    }
}
