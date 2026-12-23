import { Module } from '@nestjs/common';

import { CoreConfigModule } from '@app/common/core/config/core-config.module';
import { DatabaseModule } from '@app/database';

import { FilesController } from './files.controller';
import { FilesService } from './files.service';
import { S3Service } from './s3.service';

@Module({
  imports: [CoreConfigModule, DatabaseModule],
  controllers: [FilesController],
  providers: [FilesService, S3Service],
})
export class FilesModule {}
