import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { CertService } from './cert.service';

@Processor('certification')
export class CertProcessor {
    constructor(private readonly certService: CertService) { }

    @Process('generate')
    async handleGenerate(job: Job) {
        const { userId, courseId, score, checkEngagement } = job.data;
        console.log(`[BullMQ] Processing cert job for user ${userId}, course ${courseId}, score ${score}`);

        try {
            // Engagement guard: only check if explicitly required
            if (checkEngagement) {
                const hasWatched = await this.certService.checkEngagementGuard(userId, courseId);
                if (!hasWatched) {
                    console.warn(`[BullMQ] Engagement guard FAILED for user ${userId} — certificate not issued.`);
                    return { success: false, reason: 'ENGAGEMENT_GUARD_FAILED' };
                }
            }

            const cert = await this.certService.createCertificate(userId, courseId);
            console.log(`[BullMQ] Certificate issued: ${cert.uniqueVerifyId}`);
            return { success: true, certId: cert.id };
        } catch (err) {
            console.error(`[BullMQ] Job Failed: ${err.message}`);
            throw err;
        }
    }
}
