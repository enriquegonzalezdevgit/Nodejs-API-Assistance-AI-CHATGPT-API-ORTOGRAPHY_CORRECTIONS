import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { OrthographyDto } from './dtos';
import { orthographyCheckUseCase } from './use-cases';

@Injectable()
export class GtpService {
  private readonly openai: OpenAI;
  private readonly model: string;

  constructor(config: ConfigService) {
    this.openai = new OpenAI({ apiKey: config.getOrThrow<string>('OPENAI_API_KEY') });
    this.model = config.get<string>('OPENAI_MODEL', 'gpt-4o-mini');
  }

  orthographyCheck({ prompt, maxTokens }: OrthographyDto) {
    return orthographyCheckUseCase(this.openai, { prompt, maxTokens, model: this.model });
  }
}
