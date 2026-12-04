'use client';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { PageHeading } from '../components/page-heading';
import { useLocale } from '../components/locale-provider';
import { getMessages } from '../lib/i18n';

export default function ErrorPage({ reset }: { reset: () => void }) {
  const messages = getMessages(useLocale());

  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading
        eyebrow={messages.unexpectedErrorEyebrow}
        title={messages.unexpectedErrorTitle}
        description={messages.unexpectedErrorDescription}
      />
      <Button variant="contained" onClick={reset}>{messages.retry}</Button>
    </Container>
  );
}
