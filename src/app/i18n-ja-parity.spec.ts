import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Guards the Japanese file while it is still being written: every line in
 * `ja.json` must exist in `en.json`, carry a value, and keep the placeholders
 * the English line interpolates. Without these checks a partial translation
 * rots silently, because missing keys fall back to English rather than fail.
 */

const SOURCE = 'src/assets/i18n/en.json';
const TRANSLATION = 'src/assets/i18n/ja.json';

/** Matches the `{{ value }}` interpolations the transpiler replaces. */
const PLACEHOLDER = /\{\{\s*([^}]+?)\s*\}\}/g;

function placeholders(value: string): string[] {
  return [...value.matchAll(PLACEHOLDER)].map((match) => match[1].trim());
}

function read(path: string): Record<string, string> {
  return JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>;
}

const english = read(SOURCE);
const japanese = read(TRANSLATION);

describe('japanese translation', () => {
  it('names only keys the English file defines', () => {
    const invented = Object.keys(japanese).filter((key) => !(key in english));

    expect(invented).toEqual([]);
  });

  it('gives every translated key a non-empty value', () => {
    const empty = Object.entries(japanese)
      .filter(([, value]) => value.trim() === '')
      .map(([key]) => key);

    expect(empty).toEqual([]);
  });

  it('keeps every placeholder the English line interpolates', () => {
    const dropped = Object.entries(japanese)
      .filter(([key, value]) => {
        const expected = placeholders(english[key]);
        const actual = new Set(placeholders(value));
        return expected.some((name) => !actual.has(name));
      })
      .map(([key]) => key);

    expect(dropped).toEqual([]);
  });
});
