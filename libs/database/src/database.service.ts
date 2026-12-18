import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

import { PrismaPg } from '@prisma/adapter-pg';

import { PrismaClient } from '../../../generated/prisma/client';

@Injectable()
export class DatabaseService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error('DATABASE_URL is not defined');
    }

    const adapter = new PrismaPg({
      connectionString,
      // Пул без активных запросов не должен удерживать процесс.
      // Иначе Jest остаётся живым после закрытия приложений.
      max: 2, // можем добавиться больше, если будет много параллельных запросов
      allowExitOnIdle: true,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10_000,
      // Простаивающее соединение удалённая база закрывает сама.
      idleTimeoutMillis: 1_000, // 1 секунда очень мало, соединения могут закрываться, но это не критично, т.к. Prisma сама переподключается.
      maxLifetimeSeconds: 30,
      // Уснувшая база поднимается дольше нескольких секунд.
      connectionTimeoutMillis: 20_000,
      // Короче этого удалённый запрос не успевает и приходит как Query read timeout.
      query_timeout: 15_000,
    });

    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
    console.log('PostgreSQL connection established');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
