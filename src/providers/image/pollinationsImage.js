import { env } from '../../config/env.js';
import { fetchDataUrl } from '../../utils/http.js';

export async function callPollinationsImage(prompt) {
  const model = env.models.pollinationsImage;
  const url = new URL(`https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}`);

  url.searchParams.set('model', model);
  url.searchParams.set('width', '1024');
  url.searchParams.set('height', '1024');
  url.searchParams.set('nologo', 'true');
  url.searchParams.set('private', 'true');
  url.searchParams.set('safe', 'true');

  const imageUrl = await fetchDataUrl(url, {
    headers: {
      Authorization: `Bearer ${env.pollinationsApiKey}`,
    },
  });

  return {
    kind: 'image',
    model,
    imageUrl,
  };
}
