import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CoursesService {
    constructor(
        private prisma: PrismaService,
        private notificationsService: NotificationsService
    ) { }

    async findAll(userRole?: string, userId?: string) {
        let where: any = { status: 'PUBLISHED' };

        // Admins and Reviewers see everything
        if (userRole === 'ADMIN' || userRole === 'REVIEWER') {
            where = {};
        } 
        // Instructors see their own drafts/reviews
        else if (userRole === 'INSTRUCTOR' && userId) {
            where = {
                OR: [
                    { status: 'PUBLISHED' },
                    { instructorId: userId }
                ]
            };
        }

        return this.prisma.course.findMany({
            where,
            include: {
                modules: { include: { lessons: true } },
                quiz: { include: { questions: true } },
                instructor: { select: { name: true, email: true } }
            },
        });
    }

    async findOne(id: string) {
        return this.prisma.course.findUnique({
            where: { id },
            include: {
                modules: { include: { lessons: true } },
                quiz: { include: { questions: true } }
            },
        });
    }

    async enroll(userId: string, courseId: string) {
        const enrollment = await this.prisma.enrollment.create({
            data: {
                userId,
                courseId,
                status: 'ENROLLED',
            },
        });

        const course = await this.prisma.course.findUnique({ where: { id: courseId } });
        if (course) {
            await this.notificationsService.create(
                userId,
                'Course Enrollment',
                `You have successfully enrolled in "${course.title}".`,
                'INFO'
            );
        }

        return enrollment;
    }

    async getEnrollment(userId: string, courseId: string) {
        return this.prisma.enrollment.findFirst({
            where: { userId, courseId },
        });
    }

    async create(data: any) {
        return this.prisma.course.create({
            data: {
                title: data.title,
                description: data.description,
                instructorId: data.instructorId,
                status: 'DRAFT',
            }
        });
    }

    async update(id: string, data: any) {
        return this.prisma.course.update({
            where: { id },
            data
        });
    }

    async toggleLessonProgress(userId: string, lessonId: string, isCompleted: boolean) {
        const progress = await this.prisma.lessonProgress.upsert({
            where: { userId_lessonId: { userId, lessonId } },
            update: { isCompleted },
            create: { userId, lessonId, isCompleted },
            include: { lesson: { include: { module: true } } }
        });

        // Recalculate enrollment progress
        const courseId = progress.lesson.module.courseId;
        await this.calculateProgress(userId, courseId);

        return progress;
    }

    async getLessonProgress(userId: string, courseId: string) {
        return this.prisma.lessonProgress.findMany({
            where: {
                userId,
                lesson: { module: { courseId } }
            }
        });
    }

    async calculateProgress(userId: string, courseId: string) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            include: { modules: { include: { lessons: true } } }
        });

        if (!course) return;

        const totalLessons = course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
        if (totalLessons === 0) return;

        const completedCount = await this.prisma.lessonProgress.count({
            where: {
                userId,
                isCompleted: true,
                lesson: { module: { courseId } }
            }
        });

        const progressPercent = (completedCount / totalLessons) * 100;

        await this.prisma.enrollment.updateMany({
            where: { userId, courseId },
            data: { progress: progressPercent }
        });
    }

    async createModule(courseId: string, data: any) {
        const moduleCount = await this.prisma.module.count({ where: { courseId } });
        return this.prisma.module.create({
            data: {
                ...data,
                courseId,
                order: data.order !== undefined ? data.order : moduleCount + 1
            }
        });
    }

    async createLesson(moduleId: string, data: any) {
        const lessonCount = await this.prisma.lesson.count({ where: { moduleId } });
        return this.prisma.lesson.create({
            data: {
                ...data,
                moduleId,
                order: data.order !== undefined ? data.order : lessonCount + 1
            }
        });
    }

    async deleteLesson(lessonId: string) {
        return this.prisma.lesson.delete({
            where: { id: lessonId }
        });
    }

    async updateLesson(lessonId: string, data: any) {
        return this.prisma.lesson.update({
            where: { id: lessonId },
            data
        });
    }

    async remove(id: string) {
        return this.prisma.course.delete({
            where: { id }
        });
    }

    async submitForReview(id: string) {
        return this.prisma.course.update({
            where: { id },
            data: { status: 'REVIEW' }
        });
    }

    async recordProctoringEvent(userId: string, data: { attemptId?: string, eventType: string, metadata?: any }) {
        return this.prisma.proctoringEvent.create({
            data: {
                userId,
                attemptId: data.attemptId,
                eventType: data.eventType,
                metadata: data.metadata,
            }
        });
    }
}
