import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ConfidentialClientApplication } from '@azure/msal-node';
import { Client } from '@microsoft/microsoft-graph-client';
import 'isomorphic-fetch';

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

  async getSessionsForStudent(userId: string) {
    console.log(`[LiveSessions] getSessionsForStudent called for userId: ${userId}`);

    // Find all courses the student is enrolled in
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true, batchId: true },
    });

    console.log(`[LiveSessions] Found ${enrollments.length} enrollments:`, enrollments);

    if (enrollments.length === 0) {
      console.log('[LiveSessions] No enrollments found, returning []');
      return [];
    }

    const courseIds = enrollments.map(e => e.courseId);

    // Find all batches for those courses
    const batches = await this.prisma.batch.findMany({
      where: { courseId: { in: courseIds } },
      select: { id: true, courseId: true },
    });

    console.log(`[LiveSessions] Found ${batches.length} batches for courses:`, batches);

    const batchIds = batches.map(b => b.id);
    if (batchIds.length === 0) {
      console.log('[LiveSessions] No batches found for enrolled courses, returning []');
      return [];
    }

    const sessions = await this.prisma.liveSession.findMany({
      where: { batchId: { in: batchIds } },
      include: {
        batch: { select: { title: true, course: { select: { title: true } } } },
      },
      orderBy: { startTime: 'asc' },
    });

    console.log(`[LiveSessions] Found ${sessions.length} sessions for student`);
    return sessions;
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
    });

    if (!session) throw new NotFoundException('Live session not found');
    if (!session.meetingUrl) throw new BadRequestException('No meeting URL found for this session');

    // Extract meeting ID from link (Teams join URL)
    // Format usually: https://teams.microsoft.com/l/meetup-join/...
    
    // For Production, we expect the user to have configured these ENV vars
    const tenantId = process.env.AZURE_TENANT_ID;
    const clientId = process.env.AZURE_CLIENT_ID;
    const clientSecret = process.env.AZURE_CLIENT_SECRET;

    if (!tenantId || !clientId || !clientSecret) {
      throw new Error('Azure/Teams configuration missing in environment variables');
    }

    const msalConfig = {
      auth: {
        clientId,
        authority: `https://login.microsoftonline.com/${tenantId}`,
        clientSecret,
      }
    };

    const cca = new ConfidentialClientApplication(msalConfig);
    const tokenResponse = await cca.acquireTokenByClientCredential({
      scopes: ['https://graph.microsoft.com/.default'],
    });

    const graphClient = Client.init({
      authProvider: (done) => {
        done(null, tokenResponse.accessToken);
      },
    });

    // 1. Find the onlineMeeting by joinWebUrl
    const meetings = await graphClient.api('/communications/onlineMeetings')
      .filter(`joinWebUrl eq '${session.meetingUrl}'`)
      .get();

    if (!meetings.value || meetings.value.length === 0) {
      throw new Error('Could not find the MS Teams meeting via Graph API. Ensure the link is correct.');
    }

    const meetingId = meetings.value[0].id;

    // 2. Get attendance reports
    const reports = await graphClient.api(`/communications/onlineMeetings/${meetingId}/attendanceReports`)
      .get();

    if (!reports.value || reports.value.length === 0) {
      return { message: 'No attendance reports found yet for this meeting.', syncedCount: 0 };
    }

    // Get the latest report
    const latestReportId = reports.value[reports.value.length - 1].id;
    const details = await graphClient.api(`/communications/onlineMeetings/${meetingId}/attendanceReports/${latestReportId}/attendanceRecords`)
      .get();

    const attendanceRecords = details.value;
    const syncedRecords = [];

    for (const record of attendanceRecords) {
      // Find user by email or upn
      const user = await this.prisma.user.findFirst({
        where: { email: { equals: record.identity.displayName, mode: 'insensitive' } }
      });

      if (user) {
        const duration = Math.floor(record.totalAttendanceInSeconds / 60);

        const result = await this.prisma.sessionAttendance.upsert({
          where: {
            sessionId_userId: {
              sessionId: session.id,
              userId: user.id
            }
          },
          update: {
            durationInMinutes: duration,
            joinTime: new Date(record.attendanceIntervals[0].joinDateTime),
            leaveTime: new Date(record.attendanceIntervals[record.attendanceIntervals.length - 1].leaveDateTime)
          },
          create: {
            sessionId: session.id,
            userId: user.id,
            durationInMinutes: duration,
            joinTime: new Date(record.attendanceIntervals[0].joinDateTime),
            leaveTime: new Date(record.attendanceIntervals[record.attendanceIntervals.length - 1].leaveDateTime)
          }
        });
        syncedRecords.push(result);
      }
    }

    return {
      message: `Successfully synchronized MS Teams attendance from Microsoft Graph`,
      syncedCount: syncedRecords.length,
      totalGraphRecords: attendanceRecords.length,
    };
  }

  async scheduleMeeting(data: { batchId: string; title: string; startTime: string; endTime: string; meetingUrl: string }) {
    if (!data.meetingUrl) {
      throw new BadRequestException('A meeting URL is required.');
    }

    return this.prisma.liveSession.create({
      data: {
        batchId: data.batchId,
        title: data.title,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        meetingUrl: data.meetingUrl,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.liveSession.delete({
      where: { id },
    });
  }
}
