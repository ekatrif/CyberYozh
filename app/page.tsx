import { Suspense } from 'react';
import Container from '@mui/material/Container';
import { LoadError } from '@/components/load-error';
import { PostsLoadingState } from '@/components/loading-state';
import { PageHeading } from '@/components/page-heading';
import { PostList } from '@/components/post-list';
import { ApiError, getPosts, type Post } from '@/lib/jsonplaceholder';
import { getLocale } from '@/lib/get-locale';
import { formatApiErrorMessage, getMessages, type Locale } from '@/lib/i18n';

async function PostsContent({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  let posts: Post[];

  try {
    posts = await getPosts();
  } catch (error) {
    if (!(error instanceof ApiError)) {
      throw error;
    }

    return <LoadError message={formatApiErrorMessage(messages.postsError, error.code, locale)} retryHref="/" locale={locale} />;
  }

  return <PostList initialPosts={posts} locale={locale} />;
}

export default async function HomePage() {
  const locale = await getLocale();
  const messages = getMessages(locale);
  return (
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading
        eyebrow={messages.homeEyebrow}
        title={messages.homeTitle}
        description={messages.homeDescription}
      />
      <Suspense fallback={<PostsLoadingState text={messages.loadingPosts} />}>
        <PostsContent locale={locale} />
      </Suspense>
    </Container>
  );
}
