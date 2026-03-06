import { Controller, Get, Param, NotFoundException, Res } from '@nestjs/common';
import { Response } from 'express';
import { CertService } from './cert.service';

/**
 * Public endpoint — no auth required.
 * Used by QR codes to verify certificate authenticity.
 */
@Controller('verify')
export class VerifyController {
    constructor(private readonly certService: CertService) { }

    @Get(':verifyId')
    async verifyCertificate(@Param('verifyId') verifyId: string, @Res() res: Response) {
        const cert = await this.certService.verifyCertificate(verifyId);
        if (!cert) throw new NotFoundException('Certificate not found or has been revoked.');

        // Return JSON for API consumers / QR code scanning
        return res.json({
            valid: cert.status === 'VALID',
            verificationId: cert.uniqueVerifyId,
            recipient: cert.user?.name || cert.user?.email,
            course: cert.course?.title,
            issueDate: cert.issueDate,
            status: cert.status,
        });
    }
}
