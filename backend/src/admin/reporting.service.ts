import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportingService {
    constructor(private prisma: PrismaService) { }

    async generateBatchReport(batchId: string): Promise<string> {
        const batch = await this.prisma.batch.findUnique({
            where: { id: batchId },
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

        if (!batch) throw new NotFoundException('Batch not found');

        const reportDir = path.join(process.cwd(), 'local-uploads', 'reports');
        if (!fs.existsSync(reportDir)) {
            fs.mkdirSync(reportDir, { recursive: true });
        }

        const fileName = `report_batch_${batchId.substring(0, 8)}.pdf`;
        const filePath = path.join(reportDir, fileName);
        const reportUrl = `http://localhost:3001/local-uploads/reports/${fileName}`;

        await new Promise<void>((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // Header
            doc.fontSize(20).text('Batch Audit Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`);
            doc.moveDown();

            // Batch Info Table
            doc.fontSize(14).font('Helvetica-Bold').text('Batch Details');
            doc.font('Helvetica').fontSize(10);
            doc.text(`Title: ${batch.title}`);
            doc.text(`Course: ${batch.course.title}`);
            doc.text(`Trainer: ${batch.trainer?.name || 'N/A'} (${batch.trainer?.email || ''})`);
            doc.text(`Schedule: ${batch.startDate.toLocaleDateString()} - ${batch.endDate?.toLocaleDateString() || 'Ongoing'}`);
            doc.moveDown();

            // Attendance/Enrollment Table Header
            doc.fontSize(14).font('Helvetica-Bold').text('Student Enrollment & Progress');
            doc.moveDown(0.5);

            const tableTop = doc.y;
            doc.font('Helvetica-Bold').fontSize(10);
            doc.text('Student Name', 50, tableTop);
            doc.text('Email', 200, tableTop);
            doc.text('Status', 350, tableTop);
            doc.text('Progress', 450, tableTop);

            doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

            // Table Rows
            let currentY = tableTop + 25;
            batch.enrollments.forEach(enrollment => {
                if (currentY > 700) {
                    doc.addPage();
                    currentY = 50;
                }
                doc.font('Helvetica').fontSize(9);
                doc.text(enrollment.user.name || 'Anonymous', 50, currentY);
                doc.text(enrollment.user.email, 200, currentY);
                doc.text(enrollment.status, 350, currentY);
                doc.text(`${enrollment.progress.toFixed(1)}%`, 450, currentY);
                currentY += 20;
            });

            // Footer
            const pageCount = doc.bufferedPageRange().count;
            for (let i = 0; i < pageCount; i++) {
                doc.switchToPage(i);
                doc.fontSize(8).fillColor('grey').text(
                    `SIEHS Unified Learning Platform - Confidential Audit Record - Page ${i + 1} of ${pageCount}`,
                    50,
                    doc.page.height - 50,
                    { align: 'center' }
                );
            }

            doc.end();
            stream.on('finish', resolve);
            stream.on('error', reject);
        });

        return reportUrl;
    }

    async getOverallStatsReport(): Promise<string> {
        // Implementation for overall platform stats report if needed
        return "";
    }
}
