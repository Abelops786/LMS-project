import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as PDFDocument from 'pdfkit';
import * as ExcelJS from 'exceljs';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportingService {
    constructor(private prisma: PrismaService) { }

    async generateBatchReport(batchId: string, format: 'pdf' | 'excel' = 'pdf'): Promise<string> {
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

        if (format === 'excel') {
            return this.generateExcelReport(batch, reportDir);
        }

        return this.generatePdfReport(batch, reportDir);
    }

    private async generateExcelReport(batch: any, reportDir: string): Promise<string> {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Batch Report');

        // Header info
        worksheet.addRow(['Batch Audit Report']);
        worksheet.addRow([`Generated on: ${new Date().toLocaleString()}`]);
        worksheet.addRow([]);
        worksheet.addRow(['Batch Details']);
        worksheet.addRow(['Title', batch.title]);
        worksheet.addRow(['Course', batch.course.title]);
        worksheet.addRow(['Trainer', `${batch.trainer?.name || 'N/A'} (${batch.trainer?.email || ''})`]);
        worksheet.addRow(['Schedule', `${batch.startDate.toLocaleDateString()} - ${batch.endDate?.toLocaleDateString() || 'Ongoing'}`]);
        worksheet.addRow([]);

        // Student Table
        const tableHeader = ['Student Name', 'Email', 'Status', 'Progress'];
        worksheet.addRow(tableHeader);

        batch.enrollments.forEach(enrollment => {
            worksheet.addRow([
                enrollment.user.name || 'Anonymous',
                enrollment.user.email,
                enrollment.status,
                `${enrollment.progress.toFixed(1)}%`
            ]);
        });

        // Styling
        worksheet.getRow(1).font = { bold: true, size: 14 };
        worksheet.getRow(4).font = { bold: true };
        worksheet.getRow(11).font = { bold: true };
        worksheet.getColumn(1).width = 25;
        worksheet.getColumn(2).width = 30;
        worksheet.getColumn(3).width = 15;
        worksheet.getColumn(4).width = 12;

        const fileName = `report_batch_${batch.id.substring(0, 8)}.xlsx`;
        const filePath = path.join(reportDir, fileName);
        await workbook.xlsx.writeFile(filePath);

        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
        return `${backendUrl}/local-uploads/reports/${fileName}`;
    }

    private async generatePdfReport(batch: any, reportDir: string): Promise<string> {
        const fileName = `report_batch_${batch.id.substring(0, 8)}.pdf`;
        const filePath = path.join(reportDir, fileName);
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
        const reportUrl = `${backendUrl}/local-uploads/reports/${fileName}`;

        await new Promise<void>((resolve, reject) => {
            const doc = new PDFDocument({ margin: 50 });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            doc.fontSize(20).text('Batch Audit Report', { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Generated on: ${new Date().toLocaleString()}`);
            doc.moveDown();

            doc.fontSize(14).font('Helvetica-Bold').text('Batch Details');
            doc.font('Helvetica').fontSize(10);
            doc.text(`Title: ${batch.title}`);
            doc.text(`Course: ${batch.course.title}`);
            doc.text(`Trainer: ${batch.trainer?.name || 'N/A'} (${batch.trainer?.email || ''})`);
            doc.text(`Schedule: ${batch.startDate.toLocaleDateString()} - ${batch.endDate?.toLocaleDateString() || 'Ongoing'}`);
            doc.moveDown();

            doc.fontSize(14).font('Helvetica-Bold').text('Student Enrollment & Progress');
            doc.moveDown(0.5);

            const tableTop = doc.y;
            doc.font('Helvetica-Bold').fontSize(10);
            doc.text('Student Name', 50, tableTop);
            doc.text('Email', 200, tableTop);
            doc.text('Status', 350, tableTop);
            doc.text('Progress', 450, tableTop);

            doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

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

    async getPowerBiData() {
        const enrollments = await this.prisma.enrollment.findMany({
            include: {
                user: { select: { name: true, email: true, role: true, status: true } },
                course: { select: { title: true } },
                batch: { select: { title: true } }
            }
        });

        // Flatten data for Power BI
        return enrollments.map(e => ({
            studentName: e.user.name,
            studentEmail: e.user.email,
            userRole: e.user.role,
            userStatus: e.user.status,
            courseTitle: e.course.title,
            batchTitle: e.batch?.title || 'No Batch',
            enrollmentStatus: e.status,
            progress: e.progress,
            quizScore: e.quizScore,
            enrolledAt: e.enrolledAt,
            lastUpdated: e.updatedAt
        }));
    }
}
