import { createServer } from 'net';

/**
 * E2E поднимает те же TCP-микросервисы, что и `yarn start:dev`.
 * Если занять их обычные порты (3001–3003), тест упадёт с EADDRINUSE,
 * пока dev-сервер запущен. Поэтому до старта тестов выбираем свободные порты.
 *
 * Делать это в beforeAll уже поздно: Nest читает process.env в момент импорта
 * ConfigModule, а импорт спеки происходит раньше beforeAll. Jest вызывает
 * этот файл из setupFilesAfterEnv как раз до импорта спеки.
 */

// Просим ОС выдать свободный порт, сразу его отпускаем и возвращаем номер.
// Микросервис потом сам займёт этот порт. Между отпусканием и listen
// его теоретически может перехватить другой процесс — для локальных тестов это нормально.
const reserveTcpPort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const server = createServer();

    // Сокет не должен держать процесс Jest, если тест завершится раньше close.
    server.unref();
    server.once('error', reject);
    // Порт 0 значит «любой свободный».
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();

      if (address === null || typeof address === 'string') {
        server.close();
        reject(new Error('Failed to reserve a TCP port'));
        return;
      }

      const { port } = address;

      server.close((closeError) => {
        if (closeError) {
          reject(closeError);
          return;
        }

        resolve(port);
      });
    });
  });

const setupE2ePorts = async (): Promise<void> => {
  // Эти переменные читают и тестовые микросервисы, и API Gateway.
  // Одинаковые значения нужны, чтобы шлюз стучался именно в процессы теста.
  process.env.USERS_PORT = String(await reserveTcpPort());
  process.env.POSTS_PORT = String(await reserveTcpPort());
  process.env.FILES_PORT = String(await reserveTcpPort());
  //   process.env.USERS_HOST = '127.0.0.1';
  //   process.env.POSTS_HOST = '127.0.0.1';
};

// Jest ждёт setup-файл, только если наружу экспортирована сама функция.
// Обычный `export default` он не вызывает и не дожидается.
export = setupE2ePorts;
