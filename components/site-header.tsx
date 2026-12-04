import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { ThemeSelect } from '@/components/theme-select';
import { LanguageSwitch } from '@/components/language-switch';
import { getMessages, type Locale } from '@/lib/i18n';

export function SiteHeader({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
      <Container maxWidth={false} sx={{ maxWidth: '960px', py: { xs: 2, sm: 2.5 }, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Link href="/" className="brand-link" aria-label={messages.brandHome}>
          <Box component="span" className="brand-mark" aria-hidden="true">P</Box>
          <Typography component="span" sx={{ fontWeight: 800, fontSize: '1.08rem', letterSpacing: '-0.03em' }}>
            {messages.brandTitle}
          </Typography>
        </Link>
        <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
          <ThemeSelect locale={locale} />
          <LanguageSwitch locale={locale} />
        </Box>
      </Container>
    </Box>
  );
}
