import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_LOCALES } from '@/i18n/locales';

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenKeys(value as Record<string, unknown>, fullKey));
    } else {
      result[fullKey] = String(value ?? '');
    }
  }
  return result;
}

describe('i18n locale parity & branding', () => {
  const messagesDir = path.resolve(process.cwd(), 'messages');
  const localeMaps: Record<string, Record<string, string>> = {};

  for (const locale of SUPPORTED_LOCALES) {
    const filePath = path.join(messagesDir, `${locale}.json`);
    const raw = fs.readFileSync(filePath, 'utf8');
    localeMaps[locale] = flattenKeys(JSON.parse(raw) as Record<string, unknown>);
  }

  it('has exactly 6 supported locales (en, ru, az, uk, ar, tr)', () => {
    expect([...SUPPORTED_LOCALES]).toEqual(['en', 'ru', 'az', 'uk', 'ar', 'tr']);
    const files = fs
      .readdirSync(messagesDir)
      .filter((f) => f.endsWith('.json'))
      .sort();
    expect(files).toEqual(['ar.json', 'az.json', 'en.json', 'ru.json', 'tr.json', 'uk.json']);
  });

  it('has 100% identical translation keys and zero empty values across all 6 locales', () => {
    const baselineKeys = Object.keys(localeMaps.en).sort();
    expect(baselineKeys.length).toBeGreaterThan(400);

    for (const locale of SUPPORTED_LOCALES) {
      const keys = Object.keys(localeMaps[locale]).sort();
      expect(keys, `Key mismatch in ${locale}.json`).toEqual(baselineKeys);

      const emptyKeys = keys.filter((k) => localeMaps[locale][k].trim().length === 0);
      expect(emptyKeys, `Empty values in ${locale}.json`).toEqual([]);
    }
  });

  it('uses consistent GoWork branding across all locales', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const raw = fs.readFileSync(path.join(messagesDir, `${locale}.json`), 'utf8');
      expect(raw).toMatch(/GoWork/);
    }
  });
});
