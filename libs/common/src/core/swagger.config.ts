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

  if (document.paths) {
    Object.keys(document.paths).forEach((path) => {
      const pathItem = document.paths[path];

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

      const hasOperations = methods.some((method) => !!pathItem[method]);

      if (!hasOperations) {
        delete document.paths[path];
      }
    });
  }

  SwaggerModule.setup('swagger', app, document, {
    useGlobalPrefix: true,
  });
}
