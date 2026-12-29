import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { OperationObject, PathItemObject } from '@nestjs/swagger';

export function configureSwagger(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('API Gateway')
    .setDescription('The API Gateway documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth('refreshToken')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  // Фильтруем пути: оставляем только те операции, где явно указан summary или description
  if (document.paths) {
    Object.keys(document.paths).forEach((path) => {
      const pathItem = document.paths[path];

      // Список HTTP методов, которые могут быть в PathItemObject
      const methods: (keyof PathItemObject)[] = [
        'get',
        'put',
        'post',
        'delete',
        'options',
        'head',
        'patch',
        'trace',
      ];

      methods.forEach((method) => {
        const operation = pathItem[method] as OperationObject | undefined;

        if (operation && !operation.summary && !operation.description) {
          delete pathItem[method];
        }
      });

      // Если после удаления методов в пути ничего не осталось — удаляем весь путь.
      // Важно: проверяем только стандартные методы, чтобы не удалить $ref или servers.
      const hasOperations = methods.some((method) => !!pathItem[method]);
      if (!hasOperations) {
        delete document.paths[path];
      }
    });
  }

  SwaggerModule.setup('swagger', app, document);
}
