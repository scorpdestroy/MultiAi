import { env } from '../config/env.js';
import { callGeminiText } from './text/gemini.js';
import { callOpenRouterText } from './text/openrouter.js';
import { callPollinationsText } from './text/pollinationsText.js';
import { callHuggingFaceText } from './text/huggingFaceText.js';
import { callPollinationsImage } from './image/pollinationsImage.js';
import { callHuggingFaceImage } from './image/huggingFaceImage.js';

export const PROVIDERS = {
  text: {
    gemini: {
      label: 'Gemini API Free Tier',
      enabled: () => Boolean(env.geminiApiKey),
      keyUrl: 'https://aistudio.google.com/apikey',
      docsUrl: 'https://ai.google.dev/gemini-api/docs/api-key',
      run: callGeminiText,
    },
    openrouter: {
      label: 'OpenRouter Free Router',
      enabled: () => Boolean(env.openRouterApiKey),
      keyUrl: 'https://openrouter.ai/settings/keys',
      docsUrl: 'https://openrouter.ai/docs/api-reference/chat-completion',
      run: callOpenRouterText,
    },
    pollinationsText: {
      label: 'Pollinations Text',
      enabled: () => Boolean(env.pollinationsApiKey),
      keyUrl: 'https://enter.pollinations.ai',
      docsUrl: 'https://github.com/pollinations/pollinations/blob/main/APIDOCS.md',
      run: callPollinationsText,
    },
    huggingFaceText: {
      label: 'Hugging Face Text',
      enabled: () => Boolean(env.hfToken),
      keyUrl: 'https://huggingface.co/settings/tokens',
      docsUrl: 'https://huggingface.co/docs/inference-providers/tasks/chat-completion',
      run: callHuggingFaceText,
    },
  },
  image: {
    pollinationsImage: {
      label: 'Pollinations Image',
      enabled: () => Boolean(env.pollinationsApiKey),
      keyUrl: 'https://enter.pollinations.ai',
      docsUrl: 'https://github.com/pollinations/pollinations/blob/main/APIDOCS.md',
      run: callPollinationsImage,
    },
    huggingFaceImage: {
      label: 'Hugging Face Image',
      enabled: () => Boolean(env.hfToken),
      keyUrl: 'https://huggingface.co/settings/tokens',
      docsUrl: 'https://huggingface.co/docs/inference-providers/index',
      run: callHuggingFaceImage,
    },
  },
};

export function getPublicConfig() {
  return {
    text: getPublicProviders(PROVIDERS.text),
    image: getPublicProviders(PROVIDERS.image),
  };
}

function getPublicProviders(group) {
  return Object.entries(group).map(([id, provider]) => ({
    id,
    label: provider.label,
    available: provider.enabled(),
    keyUrl: provider.keyUrl,
    docsUrl: provider.docsUrl,
  }));
}
