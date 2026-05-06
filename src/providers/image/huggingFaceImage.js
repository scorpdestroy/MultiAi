import { InferenceClient } from '@huggingface/inference';
import { env } from '../../config/env.js';

export async function callHuggingFaceImage(prompt) {
  const client = new InferenceClient(env.hfToken);
  const model = env.models.hfImage;
  const provider = env.models.hfImageProvider;

  const blob = await client.textToImage({
    provider,
    model,
    inputs: prompt,
  });

  const arrayBuffer = await blob.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');

  return {
    kind: 'image',
    model: `${model}:${provider}`,
    imageUrl: `data:image/png;base64,${base64}`,
  };
}
