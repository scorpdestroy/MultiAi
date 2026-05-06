import { env } from '../config/env.js';

export async function fetchJson(url, options = {}) {
  const response = await fetchWithTimeout(url, options);
  const bodyText = await response.text();

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${bodyText || response.statusText}`);
  }

  if (!bodyText) {
    return null;
  }

  return JSON.parse(bodyText);
}

export async function fetchDataUrl(url, options = {}) {
  const response = await fetchWithTimeout(url, options);

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}: ${bodyText || response.statusText}`);
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  if (!isAllowedImageContentType(contentType)) {
    throw new Error(`Unexpected image content type: ${contentType}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString('base64');
  return `data:${contentType.split(';')[0]};base64,${base64}`;
}

export async function fetchWithTimeout(url, options = {}) {
  const timeoutMs = options.timeoutMs || env.limits.providerTimeoutMs;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
    });
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function isAllowedImageContentType(contentType) {
  return /^image\/(png|jpeg|jpg|webp)(;|$)/i.test(contentType);
}
