import { BadGatewayException } from '@nestjs/common';
import OpenAI from 'openai';

interface Options {
  prompt: string;
  model: string;
  maxTokens?: number;
}

export interface OrthographyResult {
  userScore: number;
  errors: string[];
  message: string;
}

const SYSTEM_PROMPT = `
Te serán proveídos textos en español con posibles errores ortográficos y gramaticales.
Las palabras usadas deben existir en el diccionario de la RAE.
Tu tarea es corregirlos y devolver las soluciones, junto con un porcentaje de acierto del usuario.
Si no hay errores, devuelve un mensaje de felicitaciones.
Responde solo en formato JSON con esta estructura:
{
  "userScore": number,
  "errors": string[], // ["error -> solución"]
  "message": string // usa emojis y texto para felicitar al usuario
}`;

export const orthographyCheckUseCase = async (
  openai: OpenAI,
  { prompt, model, maxTokens = 1000 }: Options,
): Promise<OrthographyResult> => {
  let content: string | null;
  try {
    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    });
    content = completion.choices[0].message.content;
  } catch (error) {
    throw new BadGatewayException('No se pudo contactar con OpenAI');
  }

  try {
    const { userScore, errors, message } = JSON.parse(content);
    return {
      userScore: Number(userScore) || 0,
      errors: Array.isArray(errors) ? errors : [],
      message: String(message ?? ''),
    };
  } catch (error) {
    throw new BadGatewayException('La respuesta del modelo no es válida');
  }
};
