import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class VideoProcessorService {
    constructor(
        @InjectQueue('video-transcoding') private readonly videoQueue: Queue,
    ) { }

    async queueForTranscoding(filePath: string, filename: string): Promise<string> {
        const job = await this.videoQueue.add('transcode', {
            filePath,
            filename,
        });
        console.log(`[VideoProcessor] Queued video ${filename} for HLS transcode. Job ID: ${job.id}`);
        return job.id as string;
    }
}
