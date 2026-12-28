import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { GtpController } from './gtp.controller';
import { GtpService } from './gtp.service';

describe('POST /gtp/orthography-check', () => {
  let app: INestApplication;
  const create = jest.fn();

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [GtpController],
      providers: [
        GtpService,
        { provide: ConfigService, useValue: { getOrThrow: () => 'test', get: (_: string, value: string) => value } },
      ],
    }).compile();
    (module.get(GtpService) as any).openai = { chat: { completions: { create } } };
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    await app.init();
  });

  afterAll(() => app.close());

  const post = (body: object) => request(app.getHttpServer()).post('/gtp/orthography-check').send(body);

  it('returns the corrections', async () => {
    const result = { userScore: 80, errors: ['ola -> hola'], message: 'Casi' };
    create.mockResolvedValueOnce({ choices: [{ message: { content: JSON.stringify(result) } }] });
    await post({ prompt: 'ola' }).expect(201, result);
  });

  it('rejects an empty prompt', () => post({ prompt: '' }).expect(400));

  it('answers 502 when the model fails or returns invalid JSON', async () => {
    create.mockResolvedValueOnce({ choices: [{ message: { content: 'no es json' } }] });
    await post({ prompt: 'hola' }).expect(502);
    create.mockRejectedValueOnce(new Error('timeout'));
    await post({ prompt: 'hola' }).expect(502);
  });
});
