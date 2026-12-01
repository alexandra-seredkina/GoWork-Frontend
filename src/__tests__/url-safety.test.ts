import { describe, it, expect } from 'vitest';
import {
  safeExternalUrl,
  isValidHttpUrl,
  resolveMediaUrl,
  toRelativeMediaPath,
  isValidUuid,
} from '@/src/lib/url-safety';

describe('url-safety', () => {
  describe('safeExternalUrl', () => {
    it('allows valid http and https URLs', () => {
      expect(safeExternalUrl('https://example.com/path?a=1')).toBe('https://example.com/path?a=1');
      expect(safeExternalUrl('http://localhost:3001/test')).toBe('http://localhost:3001/test');
    });

    it('blocks javascript:, data:, vbscript:, and file: protocols', () => {
      expect(safeExternalUrl('javascript:alert(1)')).toBeNull();
      expect(safeExternalUrl('JAVASCRIPT:alert(document.cookie)')).toBeNull();
      expect(safeExternalUrl('  javascript:void(0)  ')).toBeNull();
      expect(safeExternalUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
      expect(safeExternalUrl('vbscript:msgbox(1)')).toBeNull();
      expect(safeExternalUrl('file:///etc/passwd')).toBeNull();
    });

    it('returns null for empty or invalid URLs', () => {
      expect(safeExternalUrl('')).toBeNull();
      expect(safeExternalUrl(null)).toBeNull();
      expect(safeExternalUrl(undefined)).toBeNull();
      expect(safeExternalUrl('not-a-url')).toBeNull();
    });

    it('isValidHttpUrl mirrors safeExternalUrl', () => {
      expect(isValidHttpUrl('https://gowork.example')).toBe(true);
      expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    });
  });

  describe('resolveMediaUrl & toRelativeMediaPath', () => {
    it('prefixes relative /uploads/ paths with API URL', () => {
      expect(resolveMediaUrl('/uploads/profiles/avatar.png')).toBe(
        'http://localhost:3001/uploads/profiles/avatar.png',
      );
    });

    it('blocks path traversal and unsafe schemes in media URLs', () => {
      expect(resolveMediaUrl('/uploads/../../etc/passwd')).toBeNull();
      expect(resolveMediaUrl('/uploads/profiles\\evil.png')).toBeNull();
      expect(resolveMediaUrl('javascript:alert(1)')).toBeNull();
    });

    it('normalizes local API upload URLs back to relative paths', () => {
      expect(
        toRelativeMediaPath('http://localhost:3001/uploads/profiles/pic.jpg'),
      ).toBe('/uploads/profiles/pic.jpg');
      expect(toRelativeMediaPath('/uploads/profiles/pic.jpg')).toBe('/uploads/profiles/pic.jpg');
      expect(toRelativeMediaPath('/uploads/../../etc/passwd')).toBeNull();
      expect(toRelativeMediaPath('/uploads/profiles\\evil.jpg')).toBeNull();
      expect(toRelativeMediaPath('javascript:alert(1)')).toBeNull();
    });
  });

  describe('isValidUuid', () => {
    it('accepts valid UUIDs and rejects traversal payloads', () => {
      expect(isValidUuid('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
      expect(isValidUuid('../auth/me')).toBe(false);
      expect(isValidUuid('..%2Fauth%2Fme')).toBe(false);
      expect(isValidUuid('not-a-uuid')).toBe(false);
    });
  });
});
