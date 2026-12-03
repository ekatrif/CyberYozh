import { Suspense } from 'react';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { LoadError } from '@/components/load-error';
import { LoadingState } from '@/components/loading-state';
import { PostList } from '@/components/post-list';
import { ApiError, getPosts, type Post } from '@/lib/jsonplaceholder';

async function PostsContent() {
  let posts: Post[];

  try {
    posts = await getPosts(0, 12);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return <LoadError message="Не удалось загрузить публикации." retryHref="/" />;
  }

  return <PostList initialPosts={posts} />;
}

export default function HomePage() {
  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography
        component="h1"
        variant="h3"
        gutterBottom
        sx={{ fontSize: { xs: '2rem', sm: '3rem' } }}
      >
        Публикации
      </Typography>
      <Suspense fallback={<LoadingState text="Загрузка публикаций…" />}>
        <PostsContent />
      </Suspense>
    </Container>
  );
}
