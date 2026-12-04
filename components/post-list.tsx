'use client';

import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import { getPosts, type Post } from '@/lib/jsonplaceholder';
import { getMessages, type Locale } from '@/lib/i18n';

const EXCERPT_LENGTH = 120;
const PAGE_SIZE = 12;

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
  const [hasMore, setHasMore] = useState(initialPosts.length === PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const busy = useRef(false);

  async function loadMore() {
    if (busy.current || !hasMore) {
      return;
    }

    busy.current = true;
    setLoading(true);
    setError(false);

    try {
      const page = (await getPosts(offset, PAGE_SIZE)).slice(0, PAGE_SIZE);

      setPosts((current) => {
        const seen = new Set(current.map((post) => post.id));
        const unique = page.filter((post) => {
          if (seen.has(post.id)) {
            return false;
          }
          seen.add(post.id);
          return true;
        });
        return [...current, ...unique];
      });
      setOffset(offset + page.length);
      setHasMore(page.length === PAGE_SIZE);
    } catch {
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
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
              sx={{
                height: '100%',
                transform: 'translateY(0)',
                transition: 'transform 420ms ease-in-out, box-shadow 420ms ease-in-out, border-color 420ms ease-in-out',
                '@media (hover: hover)': {
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    borderColor: 'primary.main',
                    boxShadow: '0 12px 28px rgba(36, 42, 50, 0.09)',
                  },
                },
                '&:focus-within': {
                  transform: 'translateY(-4px)',
                  borderColor: 'primary.main',
                  boxShadow: '0 12px 28px rgba(36, 42, 50, 0.09)',
                },
                '.dark &:hover, .dark &:focus-within': {
                  boxShadow: '0 12px 28px rgba(0, 0, 0, 0.3)',
                },
                '@media (prefers-reduced-motion: reduce)': {
                  transition: 'none',
                  '&:hover, &:focus-within': { transform: 'none' },
                },
              }}
            >
              <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography component="p" sx={{ color: 'primary.main', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.12em', mb: 1.5 }}>
                  # {String(post.id).padStart(2, '0')}
                </Typography>
                <Typography component="h2" variant="h2" sx={{ fontSize: { xs: '1.4rem', sm: '1.5rem' }, mb: 1.5, overflowWrap: 'anywhere' }}>
                  <Link className="post-link" href={`/post-${post.id}`}>
                    {post.title}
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
          {messages.morePostsError}
        </Alert>
      )}
      {hasMore ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Button
            variant="contained"
            onClick={loadMore}
            disabled={loading}
            sx={{ minHeight: 44 }}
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
