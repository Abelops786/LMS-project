import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class BatchesService {
    constructor(private prisma: PrismaService) { }

    async findAll() {
        return this.prisma.batch.findMany({
            include: {
                course: { select: { title: true } },
                trainer: { select: { name: true, email: true } },
                _count: { select: { enrollments: true } }
            },
            orderBy: { startDate: 'desc' }
        });
    }

    async findByCourse(courseId: string) {
        return this.prisma.batch.findMany({
            where: { courseId },
            include: {
                trainer: { select: { name: true, email: true } },
                _count: { select: { enrollments: true } }
            }
        });
    }

    async create(data: { courseId: string, title: string, startDate: string, endDate?: string, trainerId?: string }) {
        return this.prisma.batch.create({
            data: {
                title: data.title,
                startDate: new Date(data.startDate),
                endDate: data.endDate ? new Date(data.endDate) : null,
                courseId: data.courseId,
                trainerId: data.trainerId
            }
        });
    }

    async update(id: string, data: any) {
        return this.prisma.batch.update({
            where: { id },
            data: {
                ...data,
                startDate: data.startDate ? new Date(data.startDate) : undefined,
                endDate: data.endDate ? new Date(data.endDate) : undefined,
            }
        });
    }

    async delete(id: string) {
        return this.prisma.batch.delete({
            where: { id }
        });
    }

    async assignToBatch(enrollmentId: string, batchId: string) {
        return this.prisma.enrollment.update({
            where: { id: enrollmentId },
            data: { batchId }
        });
    }

    async getBatchDetails(id: string) {
        return this.prisma.batch.findUnique({
            where: { id },
            include: {
                course: true,
                trainer: { select: { name: true, email: true } },
                enrollments: {
                    include: {
                        user: { select: { name: true, email: true } }
                    }
                }
            }
        });
    }
}
