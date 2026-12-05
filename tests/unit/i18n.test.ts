import { describe, expect, it } from 'vitest';
import { formatApiErrorMessage, parseLocale, parsePreferredLocale } from '../../lib/i18n';
import type { ApiErrorCode } from '../../lib/jsonplaceholder';
import { en } from '../../lib/messages/en';
import { ru } from '../../lib/messages/ru';

function placeholdersByKey(dictionary: Record<string, string>) {
  return Object.fromEntries(Object.entries(dictionary).map(([key, value]) => [
    key,
    [...value.matchAll(/\{([^{}]+)\}/g)].map((match) => match[1]).sort(),
  ]));
}

describe('message templates', () => {
  it('keeps the same placeholders in both languages', () => {
    const ruPlaceholders = placeholdersByKey(ru);
    expect(placeholdersByKey(en)).toEqual(ruPlaceholders);
    expect(ruPlaceholders.postNumber).toEqual(['id']);
    expect(ruPlaceholders.postFallbackTitle).toEqual(['id']);
  });
});

describe('locale selection', () => {
  it('accepts only supported explicit locale values', () => {
    expect(parseLocale('ru')).toBe('ru');
    expect(parseLocale('en')).toBe('en');
    expect(parseLocale('de')).toBeNull();
    expect(parseLocale(undefined)).toBeNull();
    expect(parseLocale(1)).toBeNull();
  });

  it('uses the highest supported browser preference and language variants', () => {
    expect(parsePreferredLocale('en-US,en;q=0.9,ru;q=0.8')).toBe('en');
    expect(parsePreferredLocale('ru-RU,ru;q=0.9,en;q=0.8')).toBe('ru');
    expect(parsePreferredLocale('de-DE,fr-FR;q=0.9,en-GB;q=0.6,ru;q=0.7')).toBe('ru');
    expect(parsePreferredLocale('en;q=0.4,ru;q=0.9')).toBe('ru');
  });

  it('ignores unavailable or rejected language ranges', () => {
    expect(parsePreferredLocale('en;q=0,ru;q=0.5')).toBe('ru');
    expect(parsePreferredLocale('en;q=invalid,ru;q=0.5')).toBe('ru');
    expect(parsePreferredLocale('de-DE,fr-FR')).toBeNull();
    expect(parsePreferredLocale(null)).toBeNull();
  });
});

describe('API error messages', () => {
  it.each([
    ['network', 'Проверьте подключение к сети', 'Check your connection'],
    ['http', 'Сервис вернул ошибку', 'The service returned an error'],
    ['invalid-response', 'Сервис вернул некорректные данные', 'The service returned invalid data'],
    ['timeout', 'Время ожидания истекло', 'The request timed out'],
  ] satisfies [ApiErrorCode, string, string][])('uses the selected language for %s', (code, ruReason, enReason) => {
    expect(formatApiErrorMessage('Не удалось загрузить публикацию.', code, 'ru')).toContain(ruReason);
    expect(formatApiErrorMessage('Could not load the post.', code, 'en')).toContain(enReason);
  });
});
