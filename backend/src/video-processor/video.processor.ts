import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import * as ffmpeg from 'fluent-ffmpeg';
import * as ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import * as path from 'path';
import * as fs from 'fs';
import { PrismaService } from '../common/prisma.service';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

@Processor('video-transcoding')
export class VideoProcessorWorker {
    constructor(private prisma: PrismaService) {}

    @Process('transcode')
    async handleTranscode(job: Job<{ filePath: string; filename: string; lessonId?: string }>) {
        const { filePath, filename, lessonId } = job.data;

        console.log(`[Worker] Starting HLS transcode for job ${job.id}: ${filename} (Lesson: ${lessonId || 'None'})`);

        const outputDir = path.join(process.cwd(), 'local-uploads', 'hls', path.parse(filename).name);

        // Ensure the output directory exists
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputM3u8 = path.join(outputDir, 'playlist.m3u8');
        const outputMp4 = path.join(outputDir, 'offline.mp4');

        return new Promise((resolve, reject) => {
            // HLS Transcoding
            ffmpeg(filePath)
                .addOptions([
                    '-profile:v baseline',
                    '-level 3.0',
                    '-start_number 0',
                    '-hls_time 10',
                    '-hls_list_size 0',
                    '-f hls'
                ])
                .output(outputM3u8)
                .on('end', () => {
                    console.log(`[Worker] HLS Stream generated at ${outputM3u8}`);
                    
                    // Start MP4 generation for offline use
                    console.log(`[Worker] Starting MP4 generation for job ${job.id}`);
                    ffmpeg(filePath)
                        .size('720x?') // Standardize for mobile
                        .videoCodec('libx264')
                        .audioCodec('aac')
                        .output(outputMp4)
                        .on('end', async () => {
                            console.log(`[Worker] MP4 generated at ${outputMp4}`);

                            const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                            const streamUrl = `${baseUrl}/video/hls/${path.parse(filename).name}/playlist.m3u8`;
                            const downloadUrl = `${baseUrl}/video/hls/${path.parse(filename).name}/offline.mp4`;

                            if (lessonId) {
                                await this.prisma.lesson.update({
                                    where: { id: lessonId },
                                    data: { 
                                        contentUrl: streamUrl,
                                        downloadUrl: downloadUrl
                                    }
                                });
                                console.log(`[Worker] Lesson ${lessonId} updated with video assets.`);
                            }

                            resolve({ streamUrl, downloadUrl });
                        })
                        .on('error', (err) => {
                            console.error(`[Worker] MP4 generation failed:`, err);
                            reject(err);
                        })
                        .run();
                })
                .on('error', (err) => {
                    console.error(`[Worker] HLS generation failed:`, err);
                    reject(err);
                })
                .run();
        });
    }
}
