// import { Injectable } from '@nestjs/common';

// //import { CreateUserDto } from '@app/common/auth/dto/users/create-user.dto';
// import { UpdateUserDto } from '@app/common/dto/users/update-user.dto';
// import {
//   DomainException,
//   DomainExceptionCode,
//   //Extension,
// } from '@app/common/exceptions';
// import { DatabaseService } from '@app/database';

// @Injectable()
// export class UsersService {
//   constructor(private readonly databaseService: DatabaseService) {}

//   // async create(dto: CreateUserDto) {
//   //   try {
//   //     return await this.databaseService.user.create({
//   //       data: {
//   //         userName: dto.login,
//   //       },
//   //     });
//   //   } catch (error: unknown) {
//   //     if (getPrismaErrorCode(error) === 'P2002') {
//   //       throw new DomainException({
//   //         code: DomainExceptionCode.Conflict,
//   //         message: 'User with this login already exists',
//   //         errorsMessages: [
//   //           new Extension('User with this login already exists', 'login'),
//   //         ],
//   //       });
//   //     }

//   //     throw error;
//   //   }
//   // }

//   async findAll() {
//     return this.databaseService.user.findMany({
//       orderBy: {
//         createdAt: 'desc',
//       },
//     });
//   }

//   async findById(id: string) {
//     const user = await this.databaseService.user.findUnique({
//       where: { id },
//     });

//     if (!user) {
//       throw new DomainException({
//         code: DomainExceptionCode.NotFound,
//         message: `User with ID ${id} not found`,
//       });
//     }

//     return user;
//   }

//   async update(id: string, dto: UpdateUserDto) {
//     await this.findById(id);

//     return this.databaseService.user.update({
//       where: { id },
//       data: {
//         userName: dto.userName,
//       },
//     });
//   }

//   async delete(id: string) {
//     await this.findById(id);

//     return this.databaseService.user.delete({
//       where: { id },
//     });
//   }
// }
