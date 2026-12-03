import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

export default function HomePage() {
  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography component="h1" variant="h3" gutterBottom>
        Публикации
      </Typography>
      <Typography component="p" color="text.secondary">
        Список публикаций появится здесь.
      </Typography>
    </Container>
  );
}
