import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography component="h1" variant="h4" gutterBottom>
        Страница не найдена
      </Typography>
      <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
        Проверьте адрес публикации и попробуйте ещё раз.
      </Typography>
      <Link href="/">К списку публикаций</Link>
    </Container>
  );
}
