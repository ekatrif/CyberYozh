import type { ApiErrorCode } from './jsonplaceholder';
import { en } from './messages/en';
import { ru } from './messages/ru';

export type Locale = 'ru' | 'en';

export function parseLocale(value: unknown): Locale | null {
  return value === 'ru' || value === 'en' ? value : null;
}

export function parsePreferredLocale(header: string | null): Locale | null {
  if (!header) return null;

  let preferred: Locale | null = null;
  let highestQuality = 0;

  for (const entry of header.split(',')) {
    const [language, ...parameters] = entry.trim().split(';');
    const locale = parseLocale(language.trim().toLowerCase().split('-')[0]);
    if (!locale) continue;

    const qualityParameter = parameters.map((parameter) => parameter.trim().toLowerCase())
      .find((parameter) => parameter.startsWith('q='));
    const quality = qualityParameter === undefined ? 1 : Number(qualityParameter.slice(2));
    if (!Number.isFinite(quality) || quality <= 0 || quality > 1) continue;

    if (quality > highestQuality) {
      preferred = locale;
      highestQuality = quality;
    }
  }

  return preferred;
}

export function getMessages(locale: Locale): typeof en {
  return locale === 'en' ? en : ru;
}

export function formatApiErrorMessage(base: string, code: ApiErrorCode, locale: Locale): string {
  const messages = getMessages(locale);
  const reason = {
    network: messages.apiNetworkReason,
    http: messages.apiHttpReason,
    'invalid-response': messages.apiInvalidResponseReason,
    timeout: messages.apiTimeoutReason,
  }[code];
  return `${base} ${reason}`;
}

export function formatMessage(template: string, id: number): string {
  return template.replace('{id}', String(id));
}
