import Container from '@mui/material/Container';
import Link from 'next/link';
import { PageHeading } from '@/components/page-heading';
import { getLocale } from '@/lib/get-locale';
import { getMessages } from '@/lib/i18n';

export default async function NotFound() {
  const messages = getMessages(await getLocale());
  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading eyebrow={messages.notFoundEyebrow} title={messages.notFoundTitle} description={messages.notFoundDescription} />
      <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
    </Container>
  );
}
