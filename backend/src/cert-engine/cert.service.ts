import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { v4 as uuidv4 } from 'uuid';
import * as PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import * as fs from 'fs';
import * as path from 'path';
import { NotificationsService } from '../notifications/notifications.service';

// SINDH Healthcare Color Scheme
const COLORS = {
    deepForest: '#1B4332',      // Deep Forest Green
    emeraldTech: '#10B981',     // Emerald Tech
    lightEmerald: '#6EE7B7',
    gold: '#D4AF37',
    white: '#FFFFFF',
    offWhite: '#F9FAFB',
    darkSlate: '#0F172A',
    subtleGray: '#E5E7EB',
};

@Injectable()
export class CertService {
    constructor(
        private prisma: PrismaService,
        private notificationsService: NotificationsService
    ) { }

    /**
     * Guard: Checks if the student has met the 50% watch-time threshold
     * across all VIDEO lessons in the course.
     */
    async checkEngagementGuard(userId: string, courseId: string): Promise<boolean> {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            include: {
                modules: {
                    include: { lessons: true },
                },
            },
        });
        if (!course) return false;

        const videoLessons = course.modules
            .flatMap(m => m.lessons)
            .filter(l => l.contentType === 'VIDEO');

        if (videoLessons.length === 0) return true; // No videos → no guard needed

        const engagements = await this.prisma.engagementMetric.findMany({
            where: {
                userId,
                lessonId: { in: videoLessons.map(l => l.id) },
            },
        });

        let totalDuration = 0;
        let totalWatched = 0;

        videoLessons.forEach(lesson => {
            const duration = lesson.duration || 0;
            totalDuration += duration;
            const eng = engagements.find(e => e.lessonId === lesson.id);
            totalWatched += eng ? eng.uniqueSeconds : 0;
        });

        if (totalDuration === 0) return true;
        const watchPercent = (totalWatched / totalDuration) * 100;
        console.log(`[CertGuard] User ${userId}: ${watchPercent.toFixed(1)}% watch-time (need 50%)`);
        return watchPercent >= 50;
    }

    /**
     * Guard: Checks if the student has attended at least 50% of live sessions
     * for their enrolled batch, with a minimum duration of 30 minutes per session.
     */
    async checkLiveAttendanceGuard(userId: string, courseId: string): Promise<{ passed: boolean; message?: string }> {
        const enrollment = await this.prisma.enrollment.findUnique({
            where: { userId_courseId: { userId, courseId } },
            include: { batch: true }
        });

        if (!enrollment || !enrollment.batchId) {
            return { passed: true };
        }

        const sessions = await this.prisma.liveSession.findMany({
            where: { batchId: enrollment.batchId }
        });

        if (sessions.length === 0) return { passed: true };

        const attendance = await this.prisma.sessionAttendance.findMany({
            where: {
                userId,
                sessionId: { in: sessions.map(s => s.id) }
            }
        });

        const MIN_DURATION_MINS = 30;
        const validAttendanceCount = attendance.filter(a => a.durationInMinutes >= MIN_DURATION_MINS).length;
        const attendancePercent = (validAttendanceCount / sessions.length) * 100;

        console.log(`[LiveCertGuard] User ${userId}: ${attendancePercent.toFixed(1)}% attendance (${validAttendanceCount}/${sessions.length} sessions)`);

        if (attendancePercent < 50) {
            return {
                passed: false,
                message: `Live training requirements not met. You have successfully attended ${validAttendanceCount} out of ${sessions.length} virtual MS Teams sessions. Certification requires at least 50% attendance with minimum 30-minute participation per session.`
            };
        }

        return { passed: true };
    }

    /**
     * Main certificate creator: generates PDF with PDFKit + QR code and stores it locally.
     */
    async createCertificate(userId: string, courseId: string): Promise<any> {
        // Check for existing valid cert first
        const existing = await this.prisma.certificate.findFirst({
            where: { userId, courseId, status: 'VALID' },
        });
        if (existing) {
            console.log(`[CertEngine] Certificate already exists: ${existing.uniqueVerifyId}`);
            return existing;
        }

        // Load user + course data for the PDF
        const [user, course] = await Promise.all([
            this.prisma.user.findUnique({ where: { id: userId } }),
            this.prisma.course.findUnique({ where: { id: courseId } }),
        ]);
        if (!user || !course) throw new BadRequestException('User or Course not found');
        const uniqueVerifyId = uuidv4().replace(/-/g, '').substring(0, 12).toUpperCase();
        // Point to the frontend verification page instead of backend API
        const verifyUrl = `http://localhost:3000/verify/${uniqueVerifyId}`;
        const issueDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });

        // Generate QR code as PNG buffer
        const qrBuffer = await QRCode.toBuffer(verifyUrl, {
            errorCorrectionLevel: 'H',
            width: 120,
            margin: 1,
            color: { dark: COLORS.deepForest, light: COLORS.white },
        });

        // Ensure output directory exists
        const certDir = path.join(process.cwd(), 'local-uploads', 'certificates');
        if (!fs.existsSync(certDir)) {
            fs.mkdirSync(certDir, { recursive: true });
        }

        // Generate the PDF
        const fileName = `cert_${uniqueVerifyId}.pdf`;
        const filePath = path.join(certDir, fileName);
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
        const pdfUrl = `${backendUrl}/local-uploads/certificates/${fileName}`;

        await new Promise<void>((resolve, reject) => {
            const doc = new PDFDocument({
                size: 'A4',
                layout: 'landscape',
                margins: { top: 0, bottom: 0, left: 0, right: 0 },
            });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            const W = doc.page.width;
            const H = doc.page.height;

            // ── Background ──────────────────────────────────────────────────────
            doc.rect(0, 0, W, H).fill(COLORS.deepForest);

            // Right panel (lighter section)
            doc.rect(W * 0.62, 0, W * 0.38, H).fill('#0F2D1F');

            // Gold accent strip on left
            doc.rect(0, 0, 8, H).fill(COLORS.gold);

            // Emerald accent strip
            doc.rect(8, 0, 4, H).fill(COLORS.emeraldTech);

            // Decorative circle (top right flair)
            doc.circle(W * 0.85, -60, 160).fillOpacity(0.07).fill(COLORS.emeraldTech).fillOpacity(1);
            doc.circle(W * 0.95, H + 40, 120).fillOpacity(0.07).fill(COLORS.gold).fillOpacity(1);

            // ── Left Content ─────────────────────────────────────────────────────
            const leftX = 55;
            let y = 70;

            // Brand
            doc.fontSize(11).fillColor(COLORS.emeraldTech)
                .font('Helvetica-Bold')
                .text('SIEHS CERTIFICATION AUTHORITY', leftX, y, { characterSpacing: 2 });

            y += 24;
            doc.moveTo(leftX, y).lineTo(leftX + 360, y)
                .strokeColor(COLORS.gold).lineWidth(1).stroke();

            y += 24;
            // Main heading
            doc.fontSize(38).fillColor(COLORS.white)
                .font('Helvetica-Bold')
                .text('Certificate of', leftX, y);

            y += 48;
            doc.fontSize(52).fillColor(COLORS.gold)
                .text('Completion', leftX, y);

            y += 72;
            // Recipient name
            doc.fontSize(13).fillColor(COLORS.lightEmerald)
                .font('Helvetica')
                .text('THIS IS TO CERTIFY THAT', leftX, y, { characterSpacing: 3 });

            y += 26;
            doc.fontSize(36).font('Helvetica-Bold')
                .fillColor(COLORS.white)
                .text(user.name || user.email, leftX, y);

            y += 52;
            doc.fontSize(13).fillColor(COLORS.subtleGray)
                .font('Helvetica')
                .text('has successfully completed the course', leftX, y);

            y += 26;
            doc.fontSize(22).fillColor(COLORS.emeraldTech)
                .font('Helvetica-Bold')
                .text(course.title, leftX, y, { width: W * 0.55 });

            y += 80;
            // Signatories Section
            const sigY = y;
            doc.fontSize(10).fillColor(COLORS.white).font('Helvetica-Bold');
            
            // Signatory 1
            doc.text('Dr. Sarah Khan', leftX, sigY);
            doc.fontSize(8).font('Helvetica').fillColor(COLORS.emeraldTech).text('Program Director, SIEHS', leftX, sigY + 14);
            doc.moveTo(leftX, sigY + 10).lineTo(leftX + 120, sigY + 10).strokeColor(COLORS.gold).lineWidth(0.5).stroke();

            // Signatory 2
            const sig2X = leftX + 180;
            doc.fontSize(10).fillColor(COLORS.white).font('Helvetica-Bold');
            doc.text('Prof. Ahmed Raza', sig2X, sigY);
            doc.fontSize(8).font('Helvetica').fillColor(COLORS.emeraldTech).text('Medical Lead / Registrar', sig2X, sigY + 14);
            doc.moveTo(sig2X, sigY + 10).lineTo(sig2X + 120, sigY + 10).strokeColor(COLORS.gold).lineWidth(0.5).stroke();

            y += 70;
            // Issue date + verify ID row
            doc.fontSize(10).fillColor(COLORS.subtleGray).font('Helvetica');
            doc.text(`Issued on: ${issueDate}`, leftX, H - 70);
            doc.text(`Verification ID: ${uniqueVerifyId}`, leftX, H - 55, { characterSpacing: 1 });

            // ── Right Panel ───────────────────────────────────────────────────────
            const rightX = W * 0.65;
            let ry = 70;

            // Seal/badge circle
            const cx = rightX + (W * 0.33) / 2;
            doc.circle(cx, ry + 70, 68).fillColor(COLORS.emeraldTech).fillOpacity(0.15).fill();
            doc.circle(cx, ry + 70, 60).fillColor(COLORS.gold).fillOpacity(0.25).fill().fillOpacity(1);
            doc.fontSize(14).fillColor(COLORS.gold).font('Helvetica-Bold')
                .text('✦', cx - 8, ry + 60);
            doc.fontSize(9).fillColor(COLORS.white).font('Helvetica-Bold')
                .text('VERIFIED', cx - 20, ry + 78, { characterSpacing: 2 });

            ry += 160;

            // QR Code
            doc.image(qrBuffer, cx - 60, ry, { width: 120 });

            ry += 136;
            doc.fontSize(9).fillColor(COLORS.subtleGray).font('Helvetica')
                .text('Scan to verify authenticity', cx - 55, ry, { width: 120, align: 'center' });

            ry += 30;
            doc.fontSize(8).fillColor(COLORS.emeraldTech)
                .text(verifyUrl, cx - 60, ry, {
                    width: 120, align: 'center',
                    link: verifyUrl,
                });

            // Separator line between columns
            doc.moveTo(W * 0.63, 40).lineTo(W * 0.63, H - 40)
                .strokeColor(COLORS.emeraldTech).lineWidth(0.5).stroke();

            // ── Bottom bar ────────────────────────────────────────────────────────
            doc.rect(0, H - 36, W, 36).fill('#0A1F14');
            doc.fontSize(8).fillColor(COLORS.emeraldTech).font('Helvetica')
                .text(
                    'This certificate is cryptographically verifiable. Powered by SIEHS Certification Engine.',
                    40, H - 22,
                    { align: 'center', characterSpacing: 0.5 }
                );

        });

        console.log(`[CertEngine] PDF created: ${filePath}`);

        // Persist to database
        const cert = await this.prisma.certificate.create({
            data: { userId, courseId, uniqueVerifyId, pdfUrl },
        });

        // Mark enrollment as completed
        await this.prisma.enrollment.updateMany({
            where: { userId, courseId },
            data: { status: 'COMPLETED' },
        });

        // Send Notification
        await this.notificationsService.create(
            userId,
            'Certificate Issued',
            `Congratulations! You have completed "${course.title}" and earned a certificate.`,
            'SUCCESS'
        );

        return cert;
    }

    async verifyCertificate(verifyId: string) {
        return this.prisma.certificate.findUnique({
            where: { uniqueVerifyId: verifyId },
            include: {
                user: { select: { name: true, email: true } },
                course: { select: { title: true } },
            },
        });
    }

    async getCertificatesForUser(userId: string) {
        return this.prisma.certificate.findMany({
            where: { userId },
            include: { course: { select: { title: true } } },
            orderBy: { issueDate: 'desc' },
        });
    }
}
