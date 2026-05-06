import { InferenceClient } from '@huggingface/inference';
import { env } from '../../config/env.js';

const SYSTEM_PROMPT =
  'You are helping create ad copy. Give one concise but useful marketing variant in the same language as the prompt unless instructed otherwise.';

export async function callHuggingFaceText(prompt) {
  const client = new InferenceClient(env.hfToken);
  const model = env.models.hfText;
  const provider = env.models.hfTextProvider;

  const response = await client.chatCompletion({
    model,
    provider,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    max_tokens: 250,
    temperature: 0.8,
  });

  return {
    kind: 'text',
    model: `${response.model || model}:${provider}`,
    output: response.choices?.[0]?.message?.content || 'Пустой ответ',
  };
}
