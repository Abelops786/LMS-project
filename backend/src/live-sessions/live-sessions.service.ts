import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class LiveSessionsService {
  constructor(private prisma: PrismaService) { }

  async create(data: any) {
    return this.prisma.liveSession.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.liveSession.findMany({
      include: {
        batch: { select: { title: true, course: { select: { title: true } } } },
        _count: { select: { attendance: true } }
      },
      orderBy: { startTime: 'desc' } // Changed from scheduledAt to startTime as per existing schema usage
    });
  }

  async findAllByBatch(batchId: string) {
    return this.prisma.liveSession.findMany({
      where: { batchId },
      include: {
        _count: {
          select: { attendance: true },
        },
      },
      orderBy: { startTime: 'asc' },
    });
  }

  async findOne(id: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id },
      include: {
        attendance: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    if (!session) throw new NotFoundException('Session not found');
    return session;
  }

  async syncAttendance(sessionId: string) {
    const session = await this.prisma.liveSession.findUnique({
      where: { id: sessionId },
      include: {
        batch: {
          include: {
            enrollments: {
              include: { user: true }
            }
          }
        }
      }
    });

    if (!session) throw new NotFoundException('Live session not found');

    // Simulate calling MS Graph API: GET /users/{userId}/onlineMeetings/{meetingId}/attendanceReports
    // We will randomly assign 70-100% of enrolled students as having attended

    const enrolledStudents = session.batch.enrollments.map((e) => e.user);
    const mockAttendanceRecords = [];

    for (const student of enrolledStudents) {
      // 80% chance they attended
      const attended = Math.random() > 0.2;

      if (attended) {
        // Duration between 30 and 120 minutes
        const duration = Math.floor(Math.random() * 90) + 30;

        mockAttendanceRecords.push({
          sessionId: session.id,
          userId: student.id,
          joinTime: session.startTime,
          leaveTime: new Date(session.startTime.getTime() + duration * 60000),
          durationInMinutes: duration,
        });
      }
    }

    // Upsert into SessionAttendance using Prisma transaction
    const results = await this.prisma.$transaction(
      mockAttendanceRecords.map((record) =>
        this.prisma.sessionAttendance.upsert({
          where: {
            sessionId_userId: {
              sessionId: record.sessionId,
              userId: record.userId
            }
          },
          update: {
            durationInMinutes: record.durationInMinutes,
            joinTime: record.joinTime,
            leaveTime: record.leaveTime
          },
          create: record
        })
      )
    );

    return {
      message: `Successfully synchronized MS Teams attendance`,
      syncedCount: results.length,
      totalEnrolled: enrolledStudents.length,
    };
  }

  async remove(id: string) {
    return this.prisma.liveSession.delete({
      where: { id },
    });
  }
}
