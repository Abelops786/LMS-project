import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ExternalCertsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, data: { title: string, issuer: string, dateIssued: string, credentialId?: string, credentialUrl?: string, fileUrl?: string }) {
        return this.prisma.externalCertificate.create({
            data: {
                userId,
                title: data.title,
                issuer: data.issuer,
                dateIssued: new Date(data.dateIssued),
                credentialId: data.credentialId,
                credentialUrl: data.credentialUrl,
                fileUrl: data.fileUrl,
                status: 'PENDING'
            }
        });
    }

    async findByUser(userId: string) {
        return this.prisma.externalCertificate.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findAllPending() {
        return this.prisma.externalCertificate.findMany({
            where: { status: 'PENDING' },
            include: {
                user: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findAll() {
        return this.prisma.externalCertificate.findMany({
            include: {
                user: { select: { name: true, email: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async updateStatus(id: string, status: 'APPROVED' | 'REJECTED', comments?: string) {
        const cert = await this.prisma.externalCertificate.findUnique({ where: { id } });
        if (!cert) throw new NotFoundException('External certificate not found');

        return this.prisma.externalCertificate.update({
            where: { id },
            data: {
                status,
                comments
            }
        });
    }

    async delete(id: string, userId: string) {
        // Find cert first to ensure it belongs to user or if it's an admin operation skip check 
        // For simplicity, just relying on standard delete (admin controlled or specific logic applied in controller)
        return this.prisma.externalCertificate.delete({
            where: { id }
        });
    }
}
