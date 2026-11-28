import { Test, TestingModule } from '@nestjs/testing';

import { PostsController } from './posts.controller';
import { PostsModule } from './posts.module';

describe('PostsController', () => {
  let postsController: PostsController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [PostsModule],
    }).compile();

    postsController = app.get<PostsController>(PostsController);
  });

  describe('health', () => {
    it('should return "OK"', () => {
      expect(postsController.getHealth()).toBe('OK');
    });
  });
});
