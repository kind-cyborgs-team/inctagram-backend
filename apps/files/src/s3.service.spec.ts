import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import { CoreConfig } from '@app/common/core';

import { S3Service } from './s3.service';

describe('S3Service', () => {
  const config = {
    s3Region: 'us-east-1',
    s3Endpoint: 'http://localhost:9000',
    s3AccessKeyId: 'test',
    s3SecretAccessKey: 'test',
    s3ForcePathStyle: true,
    s3Bucket: 'bucket',
    s3PublicUrl: 'http://cdn.test',
  } as CoreConfig;

  let send: jest.SpyInstance;
  let service: S3Service;

  beforeEach(() => {
    send = jest
      .spyOn(S3Client.prototype, 'send')
      .mockResolvedValue({} as never);
    service = new S3Service(config);
  });

  afterEach(() => jest.restoreAllMocks());

  it('puts object and returns public url', async () => {
    const body = Buffer.from('a');

    await expect(
      service.upload('uploads/a.png', body, 'image/png'),
    ).resolves.toEqual({
      bucket: 'bucket',
      url: 'http://cdn.test/uploads/a.png',
    });

    const [command] = send.mock.calls[0] as [PutObjectCommand];
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toEqual({
      Bucket: 'bucket',
      Key: 'uploads/a.png',
      Body: body,
      ContentType: 'image/png',
    });
  });

  it('deletes object', async () => {
    await service.delete('uploads/a.png', 'bucket');

    const [command] = send.mock.calls[0] as [DeleteObjectCommand];
    expect(command).toBeInstanceOf(DeleteObjectCommand);
    expect(command.input).toEqual({ Bucket: 'bucket', Key: 'uploads/a.png' });
  });
});
