import { env } from '../config/env.js';

export function validateGenerateRequest(body, providers) {
  const errors = [];
  const textPrompt = normalizePrompt(body?.textPrompt);
  const imagePrompt = normalizePrompt(body?.imagePrompt || textPrompt);
  const textProviders = normalizeProviderList(body?.textProviders);
  const imageProviders = normalizeProviderList(body?.imageProviders);

  if (!textPrompt && !imagePrompt) {
    errors.push('Нужен хотя бы один prompt.');
  }

  if (textProviders.length > 0 && !textPrompt) {
    errors.push('Для текстовых провайдеров нужен текстовый prompt.');
  }

  if (imageProviders.length > 0 && !imagePrompt) {
    errors.push('Для генераторов изображений нужен image prompt или текстовый prompt.');
  }

  if (textPrompt.length > env.limits.textPromptMaxChars) {
    errors.push(`Текстовый prompt слишком длинный: максимум ${env.limits.textPromptMaxChars} символов.`);
  }

  if (imagePrompt.length > env.limits.imagePromptMaxChars) {
    errors.push(`Image prompt слишком длинный: максимум ${env.limits.imagePromptMaxChars} символов.`);
  }

  const selectedTextProviders = validateProviderIds(textProviders, providers.text, 'text', errors);
  const selectedImageProviders = validateProviderIds(imageProviders, providers.image, 'image', errors);

  if (selectedTextProviders.length === 0 && selectedImageProviders.length === 0) {
    errors.push('Выбери хотя бы одного доступного провайдера.');
  }

  return {
    ok: errors.length === 0,
    errors,
    value: {
      textPrompt,
      imagePrompt,
      textProviders: selectedTextProviders,
      imageProviders: selectedImageProviders,
    },
  };
}

function normalizePrompt(value) {
  return String(value || '').trim();
}

function normalizeProviderList(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(value.map((id) => String(id || '').trim()).filter(Boolean))];
}

function validateProviderIds(ids, registry, kind, errors) {
  const selected = [];

  for (const id of ids) {
    const provider = registry[id];

    if (!provider) {
      errors.push(`Неизвестный ${kind}-провайдер: ${id}.`);
      continue;
    }

    if (!provider.enabled()) {
      errors.push(`Провайдер недоступен без ключа: ${provider.label}.`);
      continue;
    }

    selected.push(id);
  }

  return selected;
}
