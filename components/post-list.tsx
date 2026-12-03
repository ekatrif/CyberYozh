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

const EXCERPT_LENGTH = 120;
const PAGE_SIZE = 12;

function excerpt(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ');
  return text.length > EXCERPT_LENGTH
    ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…`
    : text;
}

export function PostList({ initialPosts }: { initialPosts: Post[] }) {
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
    return <Alert severity="info">Публикаций пока нет.</Alert>;
  }

  return (
    <>
      <Box component="ul" aria-busy={loading} sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2 }}>
        {posts.map((post) => (
          <Box component="li" key={post.id}>
            <Card variant="outlined">
              <CardContent>
                <Typography component="h2" variant="h6" gutterBottom>
                  <Link className="post-link" href={`/post-${post.id}`}>
                    {post.title}
                  </Link>
                </Typography>
                <Typography component="p" color="text.secondary">
                  {excerpt(post.body)}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        ))}
      </Box>
      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          Не удалось загрузить следующие публикации. Попробуйте ещё раз.
        </Alert>
      )}
      {hasMore ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Button
            variant="contained"
            onClick={loadMore}
            disabled={loading}
            sx={{ minHeight: 44 }}
            startIcon={loading ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : undefined}
          >
            {loading ? 'Загрузка…' : error ? 'Повторить' : 'Show More'}
          </Button>
        </Box>
      ) : (
        <Typography component="p" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
          Все публикации показаны.
        </Typography>
      )}
      <Box component="span" role="status" aria-live="polite" className="visually-hidden">
        {loading ? 'Загружаются следующие публикации' : ''}
      </Box>
    </>
  );
}
