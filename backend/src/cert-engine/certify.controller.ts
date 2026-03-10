import { Controller, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CertService } from './cert.service';
import { PrismaService } from '../common/prisma.service';

@Controller('certify')
export class CertifyController {
    constructor(
        private readonly certService: CertService,
        private readonly prisma: PrismaService,
    ) { }

    /**
     * Called by the frontend after 100% quiz score.
     * Generates the certificate directly (no queue) for fast, reliable delivery.
     */
    @Post(':id')
    @UseGuards(JwtAuthGuard)
    async certify(
        @Param('id') courseId: string,
        @Req() req: any,
        @Body() body: { score: number; courseId?: string },
    ) {
        const userId = req.user?.userId || req.user?.sub;
        const score = body.score ?? 100;

        if (!userId) {
            return { success: false, reason: 'UNAUTHORIZED', message: 'Could not identify user.' };
        }

        if (score < 100) {
            return { success: false, reason: 'SCORE_TOO_LOW', message: 'A score of 100% is required.' };
        }

        // Check if a valid certificate already exists
        const existing = await this.prisma.certificate.findFirst({
            where: { userId, courseId, status: 'VALID' },
        });
        if (existing) {
            console.log(`[Certify] Returning existing certificate ${existing.uniqueVerifyId}`);
            return { success: true, certificate: existing, alreadyExists: true };
        }

        // ────── ENGAGEMENT GUARD (RE-ENABLED) ──────────────────────
        const engagement = await this.prisma.engagementMetric.findMany({
            where: { userId, lesson: { module: { courseId } } }
        });

        const totalLessons = await this.prisma.lesson.count({
            where: { module: { courseId } }
        });

        const completedLessons = engagement.filter(e => e.uniqueSeconds > 0).length;
        const watchThreshold = totalLessons * 0.5; // 50% threshold

        if (completedLessons < watchThreshold) {
            return {
                success: false,
                reason: 'ENGAGEMENT_GUARD_FAILED',
                message: `Engagement depth insufficient (${completedLessons}/${totalLessons} lessons). Certified competency requires 50% watch-time.`
            };
        }
        // ────────────────────────────────────────────────────────────

        // ────── LIVE ATTENDANCE GUARD (VIRTUAL SESSIONS) ────────────
        const liveGuard = await this.certService.checkLiveAttendanceGuard(userId, courseId);
        if (!liveGuard.passed) {
            return {
                success: false,
                reason: 'LIVE_ATTENDANCE_GUARD_FAILED',
                message: liveGuard.message
            };
        }
        // ────────────────────────────────────────────────────────────

        // Generate the certificate directly (synchronous, no queue needed for MVP)
        try {
            console.log(`[Certify] Generating certificate for user ${userId} in course ${courseId}`);
            const cert = await this.certService.createCertificate(userId, courseId);
            return { success: true, certificate: cert };
        } catch (err) {
            console.error(`[Certify] Failed: ${err.message}`);
            return { success: false, reason: 'GENERATION_FAILED', message: err.message };
        }
    }
}
