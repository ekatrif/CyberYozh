import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import localFont from 'next/font/local';
import { AppThemeProvider } from '@/components/theme-provider';
import { LocaleProvider } from '@/components/locale-provider';
import { SiteHeader } from '@/components/site-header';
import { getLocale } from '@/lib/get-locale';
import { getMessages } from '@/lib/i18n';

const manrope = localFont({
  src: '../assets/fonts/Manrope-Variable.ttf',
  weight: '200 800',
  display: 'swap',
  variable: '--font-manrope',
});

export async function generateMetadata(): Promise<Metadata> {
  const messages = getMessages(await getLocale());
  return { title: messages.metadataTitle, description: messages.metadataDescription };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={manrope.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" defaultMode="system" />
        <AppRouterCacheProvider>
          <AppThemeProvider>
            <CssBaseline />
            <SiteHeader locale={locale} />
            <LocaleProvider locale={locale}>{children}</LocaleProvider>
          </AppThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
