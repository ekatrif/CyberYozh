import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentList } from '@/components/comment-list';
import { LoadError } from '@/components/load-error';
import { LoadingState } from '@/components/loading-state';
import { ApiError, getComments, getPost, type Comment, type Post } from '@/lib/jsonplaceholder';
import { parsePostSlug } from '@/lib/routes';

async function CommentsContent({ postId }: { postId: number }) {
  let comments: Comment[];
  try {
    comments = await getComments(postId);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return (
      <LoadError
        message="Не удалось загрузить комментарии."
        retryHref={`/post-${postId}-comments`}
      />
    );
  }

  return <CommentList key={postId} postId={postId} initialComments={comments} />;
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const route = parsePostSlug(slug);
  if (!route) {
    notFound();
  }

  if (route.kind === 'comments') {
    let post: Post | null;

    try {
      post = await getPost(route.id);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        throw error;
      }

      return (
        <Container component="main" maxWidth="md" className="page-shell">
          <Typography
            component="h1"
            variant="h3"
            gutterBottom
            sx={{ fontSize: { xs: '2rem', sm: '3rem' } }}
          >
            Комментарии к публикации {route.id}
          </Typography>
          <LoadError message="Не удалось загрузить комментарии." retryHref={`/post-${route.id}-comments`} />
          <Box sx={{ mt: 3 }}>
            <Link href="/">К списку публикаций</Link>
          </Box>
        </Container>
      );
    }

    if (!post) {
      notFound();
    }

    return (
      <Container component="main" maxWidth="md" className="page-shell">
        <Typography
          component="h1"
          variant="h3"
          gutterBottom
          sx={{ fontSize: { xs: '2rem', sm: '3rem' } }}
        >
          Комментарии к публикации {route.id}
        </Typography>
        <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
          {post.title}
        </Typography>
        <Suspense fallback={<LoadingState text="Загрузка комментариев…" />}>
          <CommentsContent postId={route.id} />
        </Suspense>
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
        <Typography
          component="h1"
          variant="h3"
          gutterBottom
          sx={{ fontSize: { xs: '2rem', sm: '3rem' } }}
        >
          Публикация {route.id}
        </Typography>
        <LoadError message="Не удалось загрузить публикацию." retryHref={`/post-${route.id}`} />
        <Box sx={{ mt: 3 }}>
          <Link href="/">К списку публикаций</Link>
        </Box>
      </Container>
    );
  }

  if (!post) {
    notFound();
  }

  return (
    <Container component="main" maxWidth="md" className="page-shell">
      <Typography
        component="h1"
        variant="h3"
        gutterBottom
        sx={{ fontSize: { xs: '2rem', sm: '3rem' } }}
      >
        {post.title}
      </Typography>
      <Typography component="p" sx={{ whiteSpace: 'pre-line' }}>
        {post.body}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 4 }}>
        <Button
          component="a"
          href={`/post-${post.id}-comments`}
          variant="contained"
          sx={{ minHeight: 44 }}
        >
          Смотреть комментарии
        </Button>
        <Link href="/">К списку публикаций</Link>
      </Box>
    </Container>
  );
}
