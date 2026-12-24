// import { Test, TestingModule } from '@nestjs/testing';

// import { UsersController } from './users.controller';
// import { UsersService } from './users.service';

// describe('UsersController', () => {
//   let usersController: UsersController;

//   const usersServiceMock = {
//     create: jest.fn(),
//     findAll: jest.fn(),
//     findById: jest.fn(),
//     update: jest.fn(),
//     delete: jest.fn(),
//   };

//   beforeEach(async () => {
//     jest.clearAllMocks();

//     const module: TestingModule = await Test.createTestingModule({
//       controllers: [UsersController],
//       providers: [
//         {
//           provide: UsersService,
//           useValue: usersServiceMock,
//         },
//       ],
//     }).compile();

//     usersController = module.get<UsersController>(UsersController);
//   });

//   describe('health', () => {
//     it('should return OK', () => {
//       expect(usersController.getHealth()).toBe('OK');
//     });
//   });

//   describe('create', () => {
//     it('should call usersService.create', async () => {
//       const dto = { login: 'test-user' };
//       const expectedUser = { id: '1', login: 'test-user' };

//       usersServiceMock.create.mockResolvedValue(expectedUser);

//       await expect(usersController.create(dto)).resolves.toEqual(expectedUser);

//       expect(usersServiceMock.create).toHaveBeenCalledWith(dto);
//     });
//   });

//   describe('findAll', () => {
//     it('should call usersService.findAll', async () => {
//       const expectedUsers = [{ id: '1', login: 'test-user' }];

//       usersServiceMock.findAll.mockResolvedValue(expectedUsers);

//       await expect(usersController.findAll()).resolves.toEqual(expectedUsers);

//       expect(usersServiceMock.findAll).toHaveBeenCalled();
//     });
//   });

//   describe('findById', () => {
//     it('should call usersService.findById', async () => {
//       const expectedUser = { id: '1', login: 'test-user' };

//       usersServiceMock.findById.mockResolvedValue(expectedUser);

//       await expect(usersController.findById('1')).resolves.toEqual(
//         expectedUser,
//       );

//       expect(usersServiceMock.findById).toHaveBeenCalledWith('1');
//     });
//   });

//   describe('update', () => {
//     it('should call usersService.update', async () => {
//       const dto = { login: 'updated-user' };
//       const expectedUser = { id: '1', login: 'updated-user' };

//       usersServiceMock.update.mockResolvedValue(expectedUser);

//       await expect(usersController.update({ id: '1', dto })).resolves.toEqual(
//         expectedUser,
//       );

//       expect(usersServiceMock.update).toHaveBeenCalledWith('1', dto);
//     });
//   });

//   describe('delete', () => {
//     it('should call usersService.delete', async () => {
//       const expectedUser = { id: '1', login: 'test-user' };

//       usersServiceMock.delete.mockResolvedValue(expectedUser);

//       await expect(usersController.delete('1')).resolves.toEqual(expectedUser);

//       expect(usersServiceMock.delete).toHaveBeenCalledWith('1');
//     });
//   });
// });
