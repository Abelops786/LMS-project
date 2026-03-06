import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { VideoProcessorService } from './video-processor.service';
import { VideoProcessorController } from './video-processor.controller';
import { VideoProcessorWorker } from './video.processor';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'video-transcoding',
    }),
  ],
  controllers: [VideoProcessorController],
  providers: [VideoProcessorService, VideoProcessorWorker],
  exports: [VideoProcessorService],
})
export class VideoProcessorModule { }
