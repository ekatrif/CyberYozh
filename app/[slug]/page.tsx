import { cache, Suspense } from 'react';
import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommentList } from '@/components/comment-list';
import { LoadError } from '@/components/load-error';
import { CommentsLoadingState } from '@/components/loading-state';
import { NavigationButton } from '@/components/navigation-button';
import { NavigationPending } from '@/components/navigation-pending';
import { PageHeading } from '@/components/page-heading';
import { ApiError, getComments, getPost, type Comment, type Post } from '@/lib/jsonplaceholder';
import { getLocale } from '@/lib/get-locale';
import { formatApiErrorMessage, formatMessage, getMessages, type Locale } from '@/lib/i18n';
import { commentsHref, parsePostSlug, postHref } from '@/lib/routes';

const getPostForRoute = cache(getPost);
type SlugPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const route = parsePostSlug(slug);
  if (!route) return {};

  let post: Post | null;
  try {
    post = await getPostForRoute(route.id);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {};
  }
  if (!post) return {};

  const messages = getMessages(await getLocale());
  const title = route.kind === 'comments'
    ? `${messages.comments}: ${post.title} · ${messages.metadataTitle}`
    : `${post.title} · ${messages.metadataTitle}`;
  const description = route.kind === 'comments'
    ? `${messages.comments}: ${post.title}`
    : post.body.trim().replace(/\s+/g, ' ');

  return { title, description, openGraph: { title, description } };
}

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
        message={formatApiErrorMessage(messages.commentsError, error.code, locale)}
        retryHref={commentsHref(postId)}
        locale={locale}
      />
    );
  }

  return <CommentList key={postId} postId={postId} initialComments={comments} locale={locale} />;
}

export default async function SlugPage({ params }: SlugPageProps) {
  const locale = await getLocale();
  const messages = getMessages(locale);
  const { slug } = await params;
  const route = parsePostSlug(slug);
  if (!route) {
    notFound();
  }

  let post: Post | null;
  try {
    post = await getPostForRoute(route.id);
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    const commentsPage = route.kind === 'comments';
    return (
      <Container component="main" maxWidth={false} className="page-shell">
        <PageHeading
          eyebrow={commentsPage ? formatMessage(messages.postNumber, route.id) : messages.post}
          title={commentsPage ? messages.comments : formatMessage(messages.postFallbackTitle, route.id)}
        />
        <LoadError
          message={formatApiErrorMessage(messages.postError, error.code, locale)}
          retryHref={commentsPage ? commentsHref(route.id) : postHref(route.id)}
          locale={locale}
        />
        <Box sx={{ mt: 3 }}>
          <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
        </Box>
      </Container>
    );
  }

  if (!post) {
    notFound();
  }

  if (route.kind === 'comments') {
    return (
      <Container component="main" maxWidth={false} className="page-shell">
        <PageHeading eyebrow={formatMessage(messages.postNumber, route.id)} title={messages.comments} description={post.title} />
        <Suspense fallback={<CommentsLoadingState text={messages.loadingComments} />}>
          <CommentsContent postId={route.id} locale={locale} />
        </Suspense>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 5 }}>
          <Link className="subtle-link" href={postHref(route.id)} prefetch={false}>
            {messages.backToPost}<NavigationPending message={messages.loading} />
          </Link>
          <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
        </Box>
      </Container>
    );
  }

  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading eyebrow={formatMessage(messages.postNumber, post.id)} title={post.title} />
      <Card variant="outlined">
        <CardContent sx={{ p: { xs: 3, sm: 5 }, '&:last-child': { pb: { xs: 3, sm: 5 } } }}>
          <Typography component="p" sx={{ fontSize: { xs: '1.08rem', sm: '1.18rem' } }}>
            {post.body}
          </Typography>
        </CardContent>
      </Card>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2.5, mt: 4 }}>
        <NavigationButton
          href={commentsHref(post.id)}
          label={messages.viewComments}
          pendingMessage={messages.loadingComments}
        />
        <Link className="subtle-link" href="/">{messages.backToPosts}</Link>
      </Box>
    </Container>
  );
}
