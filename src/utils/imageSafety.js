const DATA_IMAGE_PATTERN = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const HTTPS_IMAGE_HOSTS = new Set(['gen.pollinations.ai']);

export function isSafeImageUrl(value) {
  const url = String(value || '');

  if (DATA_IMAGE_PATTERN.test(url)) {
    return true;
  }

  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && HTTPS_IMAGE_HOSTS.has(parsed.hostname);
  } catch {
    return false;
  }
}
