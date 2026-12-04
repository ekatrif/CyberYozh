import { Suspense } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentList } from '@/components/comment-list';
import { LoadError } from '@/components/load-error';
import { LoadingState } from '@/components/loading-state';
import { PageHeading } from '@/components/page-heading';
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
        <Container component="main" maxWidth={false} className="page-shell">
          <PageHeading eyebrow={`Публикация № ${route.id}`} title="Комментарии" />
          <LoadError message="Не удалось загрузить комментарии." retryHref={`/post-${route.id}-comments`} />
          <Box sx={{ mt: 3 }}>
            <Link className="subtle-link" href="/">К списку публикаций</Link>
          </Box>
        </Container>
      );
    }

    if (!post) {
      notFound();
    }

    return (
      <Container component="main" maxWidth={false} className="page-shell">
        <PageHeading eyebrow={`Публикация № ${route.id}`} title="Комментарии" description={post.title} />
        <Suspense fallback={<LoadingState text="Загрузка комментариев…" />}>
          <CommentsContent postId={route.id} />
        </Suspense>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 5 }}>
          <Link className="subtle-link" href={`/post-${route.id}`}>К публикации</Link>
          <Link className="subtle-link" href="/">К списку публикаций</Link>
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
      <Container component="main" maxWidth={false} className="page-shell">
        <PageHeading eyebrow="Публикация" title={`Публикация ${route.id}`} />
        <LoadError message="Не удалось загрузить публикацию." retryHref={`/post-${route.id}`} />
        <Box sx={{ mt: 3 }}>
          <Link className="subtle-link" href="/">К списку публикаций</Link>
        </Box>
      </Container>
    );
  }

  if (!post) {
    notFound();
  }

  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading eyebrow={`Публикация № ${post.id}`} title={post.title} />
      <Card component="article" variant="outlined">
        <CardContent sx={{ p: { xs: 3, sm: 5 }, '&:last-child': { pb: { xs: 3, sm: 5 } } }}>
          <Typography component="p" sx={{ whiteSpace: 'pre-line', fontSize: { xs: '1.08rem', sm: '1.18rem' }, maxWidth: '68ch' }}>
            {post.body}
          </Typography>
        </CardContent>
      </Card>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2.5, mt: 4 }}>
        <Button
          component="a"
          href={`/post-${post.id}-comments`}
          variant="contained"
          sx={{ minHeight: 44 }}
        >
          Смотреть комментарии
        </Button>
        <Link className="subtle-link" href="/">К списку публикаций</Link>
      </Box>
    </Container>
  );
}
