'use client';

import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import type { Comment } from '@/lib/jsonplaceholder';

export function CommentList({ initialComments }: { initialComments: Comment[] }) {
  const [comments] = useState(initialComments);

  if (comments.length === 0) {
    return <Alert severity="info">Пока нет комментариев.</Alert>;
  }

  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2 }}>
      {comments.map((comment) => (
        <Box component="li" key={comment.id}>
          <Card component="article" variant="outlined">
            <CardContent>
              <Typography component="h2" variant="h6">
                {comment.name}
              </Typography>
              <MuiLink href={`mailto:${comment.email}`} sx={{ overflowWrap: 'anywhere' }}>
                {comment.email}
              </MuiLink>
              <Typography component="p" sx={{ mt: 2, whiteSpace: 'pre-line' }}>
                {comment.body}
              </Typography>
            </CardContent>
          </Card>
        </Box>
      ))}
    </Box>
  );
}
