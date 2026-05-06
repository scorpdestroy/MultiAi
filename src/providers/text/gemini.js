import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

export async function callGeminiText(prompt) {
  const client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const model = env.models.geminiText;

  const response = await client.models.generateContent({
    model,
    contents: prompt,
  });

  return {
    kind: 'text',
    model,
    output: response.text || 'Пустой ответ',
  };
}
