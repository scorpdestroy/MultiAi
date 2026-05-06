import { env } from '../../config/env.js';
import { fetchJson } from '../../utils/http.js';

const SYSTEM_PROMPT =
  'You are helping create ad copy. Give one concise but useful marketing variant in the same language as the prompt unless instructed otherwise.';

export async function callOpenRouterText(prompt) {
  const model = env.models.openRouterText;
  const data = await fetchJson('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.openRouterApiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'multi-ai-compare-prototype',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ],
      temperature: 0.8,
    }),
  });

  return {
    kind: 'text',
    model: data?.model || model,
    output: data?.choices?.[0]?.message?.content || 'Пустой ответ',
  };
}
