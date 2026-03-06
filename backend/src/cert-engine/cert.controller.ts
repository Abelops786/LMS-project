import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { CertService } from './cert.service';

@Controller('certificates')
export class CertController {
    constructor(private readonly certService: CertService) { }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        const cert = await this.certService.verifyCertificate(id);
        if (!cert) throw new NotFoundException('Certificate not found');
        return cert;
    }

    @Get('verify/:verifyId')
    async verify(@Param('verifyId') verifyId: string) {
        const cert = await this.certService.verifyCertificate(verifyId);
        if (!cert) throw new NotFoundException('Invalid Verification ID');
        return cert;
    }
}
