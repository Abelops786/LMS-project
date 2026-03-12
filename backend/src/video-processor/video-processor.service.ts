import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class VideoProcessorService {
    constructor(
        @InjectQueue('video-transcoding') private readonly videoQueue: Queue,
    ) { }

    async queueForTranscoding(filePath: string, filename: string, lessonId?: string): Promise<string> {
        const job = await this.videoQueue.add('transcode', {
            filePath,
            filename,
            lessonId
        });
        console.log(`[VideoProcessor] Queued video ${filename} for HLS transcode (Lesson: ${lessonId || 'None'}). Job ID: ${job.id}`);
        return job.id as string;
    }
}
