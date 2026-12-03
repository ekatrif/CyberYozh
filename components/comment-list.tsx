'use client';

import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { CommentForm } from '@/components/comment-form';
import type { Comment } from '@/lib/jsonplaceholder';

type VisibleComment = { key: string; data: Comment };

export function CommentList({
  postId,
  initialComments,
}: {
  postId: number;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState<VisibleComment[]>(() =>
    initialComments.map((comment, index) => ({ key: `initial-${index}-${comment.id}`, data: comment })),
  );
  const nextLocalKey = useRef(0);

  function handleSubmitted(comment: Comment) {
    const key = `new-${nextLocalKey.current++}`;
    setComments((current) => [{ key, data: comment }, ...current]);
  }

  return (
    <>
      <CommentForm postId={postId} onSubmitted={handleSubmitted} />
      <Typography component="h2" variant="h5" gutterBottom>
        Комментарии
      </Typography>
      {comments.length === 0 ? (
        <Alert severity="info">Пока нет комментариев.</Alert>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2 }}>
          {comments.map(({ key, data: comment }) => (
            <Box component="li" key={key}>
              <Card component="article" variant="outlined">
                <CardContent>
                  <Typography component="h3" variant="h6">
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
      )}
    </>
  );
}
