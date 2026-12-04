import { cookies, headers } from 'next/headers';
import { DEFAULT_LOCALE, LOCALE_COOKIE } from '@/lib/constants';
import { parseLocale, parsePreferredLocale } from '@/lib/i18n';

export async function getLocale() {
  const savedLocale = parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
  if (savedLocale) return savedLocale;

  return parsePreferredLocale((await headers()).get('accept-language')) ?? DEFAULT_LOCALE;
}
