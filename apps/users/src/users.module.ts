import { Module } from '@nestjs/common';

import { CoreModule } from '@app/common';
import { DatabaseModule } from '@app/database';

import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [CoreModule, DatabaseModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
