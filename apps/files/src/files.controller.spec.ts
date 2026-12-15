import { Test, TestingModule } from '@nestjs/testing';

import { FilesController } from './files.controller';

describe('FilesController', () => {
  let filesController: FilesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilesController],
    }).compile();

    filesController = module.get<FilesController>(FilesController);
  });

  describe('health', () => {
    it('should return OK', () => {
      expect(filesController.getHealth()).toBe('OK');
    });
  });
});
