'use client';

import { useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { NavigationPending } from '@/components/navigation-pending';
import { POSTS_PAGE_SIZE } from '@/lib/constants';
import { ApiError, getPosts, type ApiErrorCode, type Post } from '@/lib/jsonplaceholder';
import { formatApiErrorMessage, getMessages, type Locale } from '@/lib/i18n';
import { postHref } from '@/lib/routes';

const EXCERPT_LENGTH = 120;

function excerpt(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ');
  return text.length > EXCERPT_LENGTH
    ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…`
    : text;
}

export function PostList({ initialPosts, locale }: { initialPosts: Post[]; locale: Locale }) {
  const messages = getMessages(locale);
  const [posts, setPosts] = useState(initialPosts);
  const [offset, setOffset] = useState(initialPosts.length);
  const [hasMore, setHasMore] = useState(initialPosts.length === POSTS_PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiErrorCode | 'unexpected' | null>(null);
  const busy = useRef(false);
  const requestController = useRef<AbortController | null>(null);

  useEffect(() => () => requestController.current?.abort(), []);

  async function loadMore() {
    if (busy.current || !hasMore) {
      return;
    }

    busy.current = true;
    const controller = new AbortController();
    requestController.current = controller;
    setLoading(true);
    setError(null);

    try {
      const newPosts = (await getPosts(offset, POSTS_PAGE_SIZE, controller.signal)).slice(0, POSTS_PAGE_SIZE);

      if (controller.signal.aborted) {
        return;
      }

      setPosts((current) => {
        const seen = new Set(current.map((post) => post.id));
        const unique = newPosts.filter((post) => {
          if (seen.has(post.id)) {
            return false;
          }
          seen.add(post.id);
          return true;
        });
        return [...current, ...unique];
      });
      setOffset(offset + newPosts.length);
      setHasMore(newPosts.length === POSTS_PAGE_SIZE);
    } catch (caught) {
      if (!controller.signal.aborted) {
        setError(caught instanceof ApiError ? caught.code : 'unexpected');
      }
    } finally {
      busy.current = false;
      requestController.current = null;
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  if (posts.length === 0) {
    return <Alert severity="info">{messages.postsEmpty}</Alert>;
  }

  return (
    <>
      <Box component="ul" aria-busy={loading} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 2, sm: 2.5 } }}>
        {posts.map((post) => (
          <Box component="li" key={post.id} sx={{ minWidth: 0 }}>
            <Card
              className="post-card"
              variant="outlined"
              sx={{ height: '100%' }}
            >
              <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography component="p" sx={{ color: 'primary.main', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.12em', mb: 1.5 }}>
                  # {String(post.id).padStart(2, '0')}
                </Typography>
                <Typography component="h2" variant="h2" sx={{ fontSize: { xs: '1.4rem', sm: '1.5rem' }, mb: 1.5, overflowWrap: 'anywhere' }}>
                  <Link className="post-link" href={postHref(post.id)} prefetch={false}>
                    {post.title}
                    <NavigationPending message={messages.loading} />
                  </Link>
                </Typography>
                <Typography component="p" color="text.secondary" sx={{ fontSize: '0.98rem', mt: 'auto' }}>
                  {excerpt(post.body)}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>
      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error === 'unexpected' ? messages.morePostsError : formatApiErrorMessage(messages.morePostsError, error, locale)}
        </Alert>
      )}
      {hasMore ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button
            variant="contained"
            onClick={loadMore}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : undefined}
          >
            {loading ? messages.loading : error ? messages.retry : messages.showMore}
          </Button>
        </Box>
      ) : (
        <Typography component="p" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
          {messages.allPostsShown}
        </Typography>
      )}
      <Box component="span" role="status" aria-live="polite" className="visually-hidden">
        {loading ? messages.loadingMorePosts : ''}
      </Box>
    </>
  );
}
