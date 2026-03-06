import { Test, TestingModule } from '@nestjs/testing';
import { VideoProcessorController } from './video-processor.controller';

describe('VideoProcessorController', () => {
  let controller: VideoProcessorController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [VideoProcessorController],
    }).compile();

    controller = module.get<VideoProcessorController>(VideoProcessorController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
