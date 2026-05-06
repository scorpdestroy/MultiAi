const SECRET_PATTERNS = [
  /sk-[A-Za-z0-9_-]+/g,
  /sk_[A-Za-z0-9_-]+/g,
  /sk-or-v1-[A-Za-z0-9_-]+/g,
  /AIza[A-Za-z0-9_-]+/g,
  /hf_[A-Za-z0-9_-]+/g,
];

export function normalizeError(error) {
  const rawMessage = error instanceof Error ? error.message : String(error || 'Unknown error');
  const compact = rawMessage.replace(/\s+/g, ' ').trim();
  const redacted = SECRET_PATTERNS.reduce(
    (message, pattern) => message.replace(pattern, '[redacted]'),
    compact,
  );

  return redacted.slice(0, 700) || 'Unknown error';
}
