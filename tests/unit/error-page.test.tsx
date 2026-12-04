import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import ErrorPage from '../../app/error';
import { LocaleProvider } from '../../components/locale-provider';

describe('unexpected error page', () => {
  it.each([
    ['ru', 'Что-то пошло не так', 'Повторить'],
    ['en', 'Something went wrong', 'Retry'],
  ] as const)('renders a localized fallback for %s', (locale, title, retryLabel) => {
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
