import { Suspense } from 'react';
import Container from '@mui/material/Container';
import { LoadError } from '@/components/load-error';
import { LoadingState } from '@/components/loading-state';
import { PageHeading } from '@/components/page-heading';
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
    <Container component="main" maxWidth={false} className="page-shell">
      <PageHeading
        eyebrow="Тестовое задание (Next.js)"
        title="Лента публикаций"
        description="Выберите запись, чтобы прочитать её целиком и присоединиться к обсуждению."
      />
      <Suspense fallback={<LoadingState text="Загрузка публикаций…" />}>
        <PostsContent />
      </Suspense>
    </Container>
  );
}
