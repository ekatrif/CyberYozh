import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { parsePostSlug } from '@/lib/routes';

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = parsePostSlug(slug);
  if (!route) {
    notFound();
  }

  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography component="h1" variant="h3" gutterBottom>
        {route.kind === 'post'
          ? `Публикация ${route.id}`
          : `Комментарии к публикации ${route.id}`}
      </Typography>
      <Link href="/">К списку публикаций</Link>
    </Container>
  );
}
