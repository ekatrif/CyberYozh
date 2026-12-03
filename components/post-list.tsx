import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Link from 'next/link';
import type { Post } from '@/lib/jsonplaceholder';

const EXCERPT_LENGTH = 120;

function excerpt(body: string): string {
  const text = body.trim().replace(/\s+/g, ' ');
  return text.length > EXCERPT_LENGTH
    ? `${text.slice(0, EXCERPT_LENGTH).trimEnd()}…`
    : text;
}

export function PostList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return <Alert severity="info">Публикаций пока нет.</Alert>;
  }

  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2 }}>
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
  );
}
