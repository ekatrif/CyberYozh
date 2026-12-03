import Alert from '@mui/material/Alert';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { PostList } from '@/components/post-list';
import { ApiError, getPosts, type Post } from '@/lib/jsonplaceholder';

export default async function HomePage() {
  let posts: Post[];

  try {
    posts = await getPosts(0, 12);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return (
      <Container component="main" maxWidth="md" className="page-shell">
        <Typography component="h1" variant="h3" gutterBottom>
          Публикации
        </Typography>
        <Alert severity="error">
          Не удалось загрузить публикации. Обновите страницу и попробуйте ещё раз.
        </Alert>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography component="h1" variant="h3" gutterBottom>
        Публикации
      </Typography>
      <PostList initialPosts={posts} />
    </Container>
  );
}
