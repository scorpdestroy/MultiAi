import express from 'express';
import { env } from './src/config/env.js';
import { PROVIDERS, getPublicConfig } from './src/providers/index.js';
import { isSafeImageUrl } from './src/utils/imageSafety.js';
import { normalizeError } from './src/utils/normalizeError.js';
import { validateGenerateRequest } from './src/validation/generateRequest.js';

const app = express();

app.use(express.json({ limit: '256kb' }));
app.use(express.static('public'));

app.get('/api/config', (_req, res) => {
  res.json(getPublicConfig());
});

app.post('/api/generate', async (req, res) => {
  const validation = validateGenerateRequest(req.body, PROVIDERS);

  if (!validation.ok) {
    return res.status(400).json({ error: validation.errors.join(' ') });
  }

  const { textPrompt, imagePrompt, textProviders, imageProviders } = validation.value;
  const textJobs = textProviders.map((id) => runProvider(PROVIDERS.text[id], id, textPrompt));
  const imageJobs = imageProviders.map((id) => runProvider(PROVIDERS.image[id], id, imagePrompt));

  const [textResults, imageResults] = await Promise.all([
    Promise.all(textJobs),
    Promise.all(imageJobs),
  ]);

  res.json({
    textPrompt,
    imagePrompt,
    textResults,
    imageResults,
  });
});

app.listen(env.port, () => {
  console.log(`Multi-AI prototype running on http://localhost:${env.port}`);
});

async function runProvider(provider, id, prompt) {
  const startedAt = Date.now();

  try {
    const result = await withProviderTimeout(provider.run(prompt));
    return normalizeProviderResult({
      id,
      label: provider.label,
      ok: true,
      latencyMs: Date.now() - startedAt,
      ...result,
    });
  } catch (error) {
    return {
      id,
      label: provider.label,
      kind: 'error',
      ok: false,
      latencyMs: Date.now() - startedAt,
      error: normalizeError(error),
    };
  }
}

async function withProviderTimeout(promise) {
  let timeoutId;
  const timeout = new Promise((_, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`Provider timed out after ${env.limits.providerTimeoutMs}ms`)),
      env.limits.providerTimeoutMs,
    );
  });

  try {
    return await Promise.race([promise, timeout]);
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeProviderResult(result) {
  if (result.kind === 'image' && !isSafeImageUrl(result.imageUrl)) {
    throw new Error('Provider returned an unsafe image URL.');
  }

  return {
    id: result.id,
    label: result.label,
    kind: result.kind,
    ok: Boolean(result.ok),
    model: result.model || 'unknown',
    latencyMs: result.latencyMs,
    output: result.output,
    imageUrl: result.imageUrl,
    error: result.error,
  };
}
