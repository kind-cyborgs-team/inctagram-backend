import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

import { CoreConfig, CoreModule } from '@app/common';
import { FILES_SERVICE } from '@app/common/messaging/service-tokens';

import { FilesController } from './files.controller';
import { FilesService } from './files.service';

@Module({
  imports: [
    CoreModule,
    ClientsModule.registerAsync([
      {
        name: FILES_SERVICE,
        imports: [CoreModule],
        inject: [CoreConfig],
        useFactory: (config: CoreConfig) => ({
          transport: Transport.TCP,
          options: {
            host: config.filesHost,
            port: config.filesPort,
          },
        }),
      },
    ]),
  ],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}
