const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validates and normalizes an external URL, strictly allowing only http: and https: protocols.
 * Blocks javascript:, data:, vbscript:, file:, and other unsafe schemes.
 */
export function safeExternalUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isValidHttpUrl(url: string): boolean {
  return safeExternalUrl(url) !== null;
}

/**
 * Resolves a stored media path (e.g. "/uploads/profiles/abc.png") or absolute http(s) URL
 * to a safe renderable image URL. Rejects unsafe schemes and path traversal.
 */
export function resolveMediaUrl(path?: string | null): string | null {
  if (!path) return null;
  const trimmed = path.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/uploads/')) {
    if (trimmed.includes('..') || trimmed.includes('\\')) {
      return null;
    }
    return `${API_URL}${trimmed}`;
  }

  return safeExternalUrl(trimmed);
}

/**
 * Normalizes an uploaded/stored media value for API submission:
 * strips our own API_URL prefix so relative "/uploads/..." paths are persisted portably.
 */
export function toRelativeMediaPath(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.includes('..') || trimmed.includes('\\')) {
    return null;
  }

  if (trimmed.startsWith(`${API_URL}/uploads/`)) {
    return trimmed.slice(API_URL.length);
  }
  if (trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  return safeExternalUrl(trimmed);
}

export function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}
