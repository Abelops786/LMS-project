import { Controller, Post, Get, Param, Query, Res, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VideoProcessorService } from './video-processor.service';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { Response } from 'express';

@Controller('video')
export class VideoProcessorController {
    constructor(private readonly videoProcessorService: VideoProcessorService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: join(process.cwd(), 'local-uploads'),
            filename: (req, file, cb) => {
                const uniqueSuffix = uuidv4() + extname(file.originalname);
                cb(null, uniqueSuffix);
            }
        }),
        fileFilter: (req, file, cb) => {
            if (!file.mimetype.match(/\/(mp4|mov|avi)$/)) {
                return cb(new BadRequestException('Only video files are allowed!'), false);
            }
            cb(null, true);
        }
    }))
    async uploadVideo(@UploadedFile() file: any, @Query('lessonId') lessonId?: string) {
        if (!file) {
            throw new BadRequestException('File is required');
        }

        // Add to Bull queue for background HLS processing
        const jobId = await this.videoProcessorService.queueForTranscoding(file.path, file.filename, lessonId);

        return {
            message: 'Video uploaded and queued for HLS transcoding.',
            jobId,
            filename: file.filename
        };
    }

    @Get('hls/:folder/:file')
    serveHlsFile(@Param('folder') folder: string, @Param('file') file: string, @Res() res: Response) {
        const filePath = join(process.cwd(), 'local-uploads', 'hls', folder, file);
        return res.sendFile(filePath);
    }
}
