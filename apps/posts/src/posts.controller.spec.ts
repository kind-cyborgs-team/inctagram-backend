import { Test, TestingModule } from '@nestjs/testing';

import { PostsController } from './posts.controller';
import { PostsService } from './posts.service';

describe('PostsController', () => {
  let postsController: PostsController;

  const postsServiceMock = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
      providers: [
        {
          provide: PostsService,
          useValue: postsServiceMock,
        },
      ],
    }).compile();

    postsController = module.get<PostsController>(PostsController);
  });

  describe('health', () => {
    it('should return OK', () => {
      expect(postsController.getHealth()).toBe('OK');
    });
  });

  describe('create', () => {
    it('should call postsService.create', async () => {
      const dto = {
        title: 'Test post',
        content: 'Test content',
        userId: 'user-1',
      };

      const expectedPost = { id: 'post-1', ...dto };

      postsServiceMock.create.mockResolvedValue(expectedPost);

      await expect(postsController.create(dto)).resolves.toEqual(expectedPost);

      expect(postsServiceMock.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should call postsService.findAll', async () => {
      const expectedPosts = [{ id: 'post-1', title: 'Test post' }];

      postsServiceMock.findAll.mockResolvedValue(expectedPosts);

      await expect(postsController.findAll()).resolves.toEqual(expectedPosts);

      expect(postsServiceMock.findAll).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should call postsService.findById', async () => {
      const expectedPost = { id: 'post-1', title: 'Test post' };

      postsServiceMock.findById.mockResolvedValue(expectedPost);

      await expect(postsController.findById('post-1')).resolves.toEqual(
        expectedPost,
      );

      expect(postsServiceMock.findById).toHaveBeenCalledWith('post-1');
    });
  });

  describe('update', () => {
    it('should call postsService.update', async () => {
      const dto = { title: 'Updated post' };
      const expectedPost = { id: 'post-1', ...dto };

      postsServiceMock.update.mockResolvedValue(expectedPost);

<<<<<<< HEAD
      await expect(postsController.update('post-1', dto)).resolves.toEqual(
        expectedPost,
      );
=======
      await expect(
        postsController.update({ id: 'post-1', dto }),
      ).resolves.toEqual(expectedPost);
>>>>>>> origin/develop

      expect(postsServiceMock.update).toHaveBeenCalledWith('post-1', dto);
    });
  });

  describe('delete', () => {
    it('should call postsService.delete', async () => {
      const expectedPost = { id: 'post-1', title: 'Test post' };

      postsServiceMock.delete.mockResolvedValue(expectedPost);

      await expect(postsController.delete('post-1')).resolves.toEqual(
        expectedPost,
      );

      expect(postsServiceMock.delete).toHaveBeenCalledWith('post-1');
    });
  });
});
