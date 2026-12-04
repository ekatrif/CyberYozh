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
import { getLocale } from '@/lib/get-locale';
import { formatMessage, getMessages, type Locale } from '@/lib/i18n';
import { parsePostSlug } from '@/lib/routes';

async function CommentsContent({ postId, locale }: { postId: number; locale: Locale }) {
  const messages = getMessages(locale);
  let comments: Comment[];
  try {
    comments = await getComments(postId);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return (
      <LoadError
        message={messages.commentsError}
        retryHref={`/post-${postId}-comments`}
        locale={locale}
      />
    );
  }

  return <CommentList key={postId} postId={postId} initialComments={comments} locale={locale} />;
}

export default async function SlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const locale = await getLocale();
  const messages = getMessages(locale);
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
          <PageHeading eyebrow={formatMessage(messages.postNumber, route.id)} title={messages.comments} />
          <LoadError message={messages.commentsError} retryHref={`/post-${route.id}-comments`} locale={locale} />
          <Box sx={{ mt: 3 }}>
            <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
          </Box>
        </Container>
      );
    }

    if (!post) {
      notFound();
    }

    return (
      <Container component="main" maxWidth={false} className="page-shell">
        <PageHeading eyebrow={formatMessage(messages.postNumber, route.id)} title={messages.comments} description={post.title} />
        <Suspense fallback={<LoadingState text={messages.loadingComments} />}>
          <CommentsContent postId={route.id} locale={locale} />
        </Suspense>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 5 }}>
          <Link className="subtle-link" href={`/post-${route.id}`}>{messages.backToPost}</Link>
          <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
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
        <PageHeading eyebrow={messages.post} title={formatMessage(messages.postFallbackTitle, route.id)} />
        <LoadError message={messages.postError} retryHref={`/post-${route.id}`} locale={locale} />
        <Box sx={{ mt: 3 }}>
          <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
        </Box>
      </Container>
    );
  }

  if (!post) {
    notFound();
  }

  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading eyebrow={formatMessage(messages.postNumber, post.id)} title={post.title} />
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
          {messages.viewComments}
        </Button>
        <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
      </Box>
    </Container>
  );
}
