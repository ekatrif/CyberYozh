import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { getMessages, type Locale } from '@/lib/i18n';

export function LoadError({ message, retryHref, locale }: { message: string; retryHref: string; locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <>
      <Alert severity="error">{message}</Alert>
      <Button component="a" href={retryHref} variant="outlined" sx={{ mt: 2, minHeight: 44 }}>
        {messages.retryLoading}
      </Button>
    </>
  );
}
