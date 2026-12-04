import Container from '@mui/material/Container';
import Link from 'next/link';
import { PageHeading } from '@/components/page-heading';

export default function NotFound() {
  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading eyebrow="Ошибка 404" title="Страница не найдена" description="Проверьте адрес публикации и попробуйте ещё раз." />
      <Link className="subtle-link" href="/">К списку публикаций</Link>
    </Container>
  );
}
