import { Module } from '@nestjs/common';

import { CoreModule } from '@app/common';

import { FilesController } from './files.controller';
import { FilesService } from './files.service';

@Module({
  imports: [CoreModule],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}
