import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentList } from '@/components/comment-list';
import { ApiError, getComments, getPost, type Comment, type Post } from '@/lib/jsonplaceholder';
import { parsePostSlug } from '@/lib/routes';

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = parsePostSlug(slug);
  if (!route) {
    notFound();
  }

  if (route.kind === 'comments') {
    let post: Post | null;
    let comments: Comment[];

    try {
      post = await getPost(route.id);
      comments = post ? await getComments(route.id) : [];
    } catch (error) {
      if (!(error instanceof ApiError)) {
        throw error;
      }

      return (
        <Container component="main" maxWidth="md" className="page-shell">
          <Typography component="h1" variant="h3" gutterBottom>
            Комментарии к публикации {route.id}
          </Typography>
          <Alert severity="error" sx={{ mb: 3 }}>
            Не удалось загрузить комментарии. Обновите страницу и попробуйте ещё раз.
          </Alert>
          <Link href="/">К списку публикаций</Link>
        </Container>
      );
    }

    if (!post) {
      notFound();
    }

    return (
      <Container component="main" maxWidth="md" className="page-shell">
        <Typography component="h1" variant="h3" gutterBottom>
          Комментарии к публикации {route.id}
        </Typography>
        <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
          {post.title}
        </Typography>
        <CommentList key={route.id} postId={route.id} initialComments={comments} />
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 4 }}>
          <Link href={`/post-${route.id}`}>К публикации</Link>
          <Link href="/">К списку публикаций</Link>
        </Box>
      </Container>
    );
  }

  let post: Post | null;
  try {
    post = await getPost(route.id);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return (
      <Container component="main" maxWidth="md" className="page-shell">
        <Typography component="h1" variant="h3" gutterBottom>
          Публикация {route.id}
        </Typography>
        <Alert severity="error" sx={{ mb: 3 }}>
          Не удалось загрузить публикацию. Обновите страницу и попробуйте ещё раз.
        </Alert>
        <Link href="/">К списку публикаций</Link>
      </Container>
    );
  }

  if (!post) {
    notFound();
  }

  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography component="h1" variant="h3" gutterBottom>
        {post.title}
      </Typography>
      <Typography component="p" sx={{ whiteSpace: 'pre-line' }}>
        {post.body}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 4 }}>
        <Button component="a" href={`/post-${post.id}-comments`} variant="contained">
          Смотреть комментарии
        </Button>
        <Link href="/">К списку публикаций</Link>
      </Box>
    </Container>
  );
}
