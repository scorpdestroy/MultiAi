import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 3000,
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
  pollinationsApiKey: process.env.POLLINATIONS_API_KEY || '',
  hfToken: process.env.HF_TOKEN || '',
  models: {
    geminiText: process.env.GEMINI_TEXT_MODEL || 'gemini-3-flash-preview',
    openRouterText: process.env.OPENROUTER_MODEL || 'openrouter/free',
    pollinationsText: process.env.POLLINATIONS_TEXT_MODEL || 'openai',
    hfText: process.env.HF_TEXT_MODEL || 'meta-llama/Llama-3.1-8B-Instruct',
    hfTextProvider: process.env.HF_TEXT_PROVIDER || 'auto',
    pollinationsImage: process.env.POLLINATIONS_IMAGE_MODEL || 'flux',
    hfImage: process.env.HF_IMAGE_MODEL || 'black-forest-labs/FLUX.1-schnell',
    hfImageProvider: process.env.HF_IMAGE_PROVIDER || 'fal-ai',
  },
  limits: {
    textPromptMaxChars: Number(process.env.TEXT_PROMPT_MAX_CHARS || 8000),
    imagePromptMaxChars: Number(process.env.IMAGE_PROMPT_MAX_CHARS || 1200),
    providerTimeoutMs: Number(process.env.PROVIDER_TIMEOUT_MS || 60000),
  },
};
