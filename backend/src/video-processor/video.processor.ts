import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import * as ffmpeg from 'fluent-ffmpeg';
import * as ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import * as path from 'path';
import * as fs from 'fs';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

@Processor('video-transcoding')
export class VideoProcessorWorker {
    @Process('transcode')
    async handleTranscode(job: Job<{ filePath: string; filename: string }>) {
        const { filePath, filename } = job.data;

        console.log(`[Worker] Starting HLS transcode for job ${job.id}: ${filename}`);

        const outputDir = path.join(process.cwd(), 'local-uploads', 'hls', path.parse(filename).name);

        // Ensure the output directory exists
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }

        const outputM3u8 = path.join(outputDir, 'playlist.m3u8');

        return new Promise((resolve, reject) => {
            ffmpeg(filePath)
                // HLS Settings
                .addOptions([
                    '-profile:v baseline',
                    '-level 3.0',
                    '-start_number 0',
                    '-hls_time 10',     // 10 second chunks
                    '-hls_list_size 0', // Keep all chunks in the playlist
                    '-f hls'            // Format
                ])
                .output(outputM3u8)
                .on('end', () => {
                    console.log(`[Worker] Job ${job.id} completed. HLS Stream generated at ${outputM3u8}`);
                    resolve({ streamUrl: `http://localhost:3001/local-uploads/hls/${path.parse(filename).name}/playlist.m3u8` });
                })
                .on('error', (err) => {
                    console.error(`[Worker] Job ${job.id} failed:`, err);
                    reject(err);
                })
                .run();
        });
    }
}
