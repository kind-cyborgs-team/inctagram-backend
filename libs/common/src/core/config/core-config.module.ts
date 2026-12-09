import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { CoreConfig } from '../core.config';
import { getEnvFilePaths } from './environment';
import { validateEnvironment } from './environment-variables';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: getEnvFilePaths(),
      ignoreEnvFile: getEnvFilePaths().length === 0,
      validate: validateEnvironment,
      expandVariables: true,
    }),
  ],
  providers: [CoreConfig],
  exports: [ConfigModule, CoreConfig],
})
export class CoreConfigModule {}
