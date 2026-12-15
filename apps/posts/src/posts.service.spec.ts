import { Test, TestingModule } from '@nestjs/testing';

import { DomainExceptionCode } from '@app/common';
import { DatabaseService } from '@app/database';

import { PostsService } from './posts.service';

describe('PostsService', () => {
  let postsService: PostsService;

  const databaseServiceMock = {
    post: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PostsService,
        {
          provide: DatabaseService,
          useValue: databaseServiceMock,
        },
      ],
    }).compile();

    postsService = module.get<PostsService>(PostsService);
  });

  describe('create', () => {
    it('should create a post', async () => {
      const dto = {
        title: 'Test post',
        content: 'Test content',
        userId: 'user-1',
      };

      const expectedPost = {
        id: 'post-1',
        ...dto,
      };

      databaseServiceMock.post.create.mockResolvedValue(expectedPost);

      const result = await postsService.create(dto);

      expect(databaseServiceMock.post.create).toHaveBeenCalledWith({
        data: {
          title: dto.title,
          content: dto.content,
          // connect открывает интерактивную транзакцию: на пулере она падает
          // с P2028 или P1017. Прямой userId — один INSERT; нет автора — P2003.
          userId: dto.userId,
        },
        include: {
          user: true,
        },
      });

      expect(result).toEqual(expectedPost);
    });
  });

  describe('findAll', () => {
    it('should return all posts', async () => {
      const expectedPosts = [
        { id: 'post-1', title: 'Post 1' },
        { id: 'post-2', title: 'Post 2' },
      ];

      databaseServiceMock.post.findMany.mockResolvedValue(expectedPosts);

      const result = await postsService.findAll();

      expect(databaseServiceMock.post.findMany).toHaveBeenCalledWith({
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          user: true,
        },
      });

      expect(result).toEqual(expectedPosts);
    });
  });

  describe('findById', () => {
    it('should return a post by ID', async () => {
      const expectedPost = {
        id: 'post-1',
        title: 'Test post',
      };

      databaseServiceMock.post.findUnique.mockResolvedValue(expectedPost);

      const result = await postsService.findById('post-1');

      expect(databaseServiceMock.post.findUnique).toHaveBeenCalledWith({
        where: { id: 'post-1' },
        include: {
          user: true,
        },
      });

      expect(result).toEqual(expectedPost);
    });

    it('should throw NotFoundException when post does not exist', async () => {
      databaseServiceMock.post.findUnique.mockResolvedValue(null);

      await expect(postsService.findById('unknown-id')).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'Post with ID unknown-id not found',
      });
    });
  });

  describe('update', () => {
    it('should update a post', async () => {
      const updatedPost = {
        id: 'post-1',
        title: 'Updated post',
      };

      databaseServiceMock.post.findUnique
        .mockResolvedValueOnce({
          id: 'post-1',
          title: 'Old post',
        })
        .mockResolvedValueOnce(updatedPost);

      databaseServiceMock.post.update.mockResolvedValue(updatedPost);

      const result = await postsService.update('post-1', {
        title: 'Updated post',
      });

      expect(databaseServiceMock.post.update).toHaveBeenCalledWith({
        where: { id: 'post-1' },
        data: {
          title: 'Updated post',
          content: undefined,
        },
      });

      expect(result).toEqual(updatedPost);
    });

    it('should throw NotFoundException when post does not exist', async () => {
      databaseServiceMock.post.findUnique.mockResolvedValue(null);

      await expect(
        postsService.update('unknown-id', { title: 'New title' }),
      ).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'Post with ID unknown-id not found',
      });

      expect(databaseServiceMock.post.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a post', async () => {
      const deletedPost = {
        id: 'post-1',
        title: 'Test post',
      };

      databaseServiceMock.post.findUnique.mockResolvedValue(deletedPost);
      databaseServiceMock.post.delete.mockResolvedValue(deletedPost);

      const result = await postsService.delete('post-1');

      expect(databaseServiceMock.post.delete).toHaveBeenCalledWith({
        where: { id: 'post-1' },
      });

      expect(result).toEqual(deletedPost);
    });

    it('should throw NotFoundException when post does not exist', async () => {
      databaseServiceMock.post.findUnique.mockResolvedValue(null);

      await expect(postsService.delete('unknown-id')).rejects.toMatchObject({
        code: DomainExceptionCode.NotFound,
        message: 'Post with ID unknown-id not found',
      });

      expect(databaseServiceMock.post.delete).not.toHaveBeenCalled();
    });
  });
});
