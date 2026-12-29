import { Test, TestingModule } from '@nestjs/testing';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

describe('PostsController', () => {
  let postsController: PostsController;
  const service = { upload: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [{ provide: PostsService, useValue: service }],
    }).compile();

    postsController = module.get<PostsController>(PostsController);
  });

  describe('health', () => {
    it('should return OK', () => {
      expect(postsController.getHealth()).toBe('OK');
    });
  });
});
