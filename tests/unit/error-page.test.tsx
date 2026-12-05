import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ErrorPage from '../../app/error';
import { LocaleProvider } from '../../components/locale-provider';
import type { Locale } from '../../lib/i18n';

describe('unexpected error page', () => {
  it.each([
    ['ru', 'Что-то пошло не так', 'Повторить'],
    ['en', 'Something went wrong', 'Retry'],
  ] satisfies [Locale, string, string][])('renders a localized fallback for %s', (locale, title, retryLabel) => {
    const html = renderToStaticMarkup(
      <LocaleProvider locale={locale}>
        <ErrorPage reset={() => {}} />
      </LocaleProvider>,
    );

    expect(html).toContain('<main');
    expect(html).toContain(title);
    expect(html).toContain(retryLabel);
  });
});
