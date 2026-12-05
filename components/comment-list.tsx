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
import { getMessages, type Locale } from '@/lib/i18n';

type CommentListProps = {
  postId: number;
  initialComments: Comment[];
  locale: Locale;
};

type VisibleComment = { key: string; data: Comment };

export function CommentList({ postId, initialComments, locale }: CommentListProps) {
  const messages = getMessages(locale);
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
      <CommentForm postId={postId} onSubmitted={handleSubmitted} locale={locale} />
      <Typography component="h2" variant="h2" sx={{ fontSize: { xs: '1.8rem', sm: '2.2rem' }, mb: 3 }}>
        {messages.comments} <Box component="span" sx={{ color: 'text.secondary', fontFamily: 'inherit', fontSize: '0.65em' }}>({comments.length})</Box>
      </Typography>
      {comments.length === 0 ? (
        <Alert severity="info">{messages.commentsEmpty}</Alert>
      ) : (
        <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2.5 }}>
          {comments.map(({ key, data: comment }) => (
            <Box component="li" key={key}>
              <Card component="article" variant="outlined">
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
                  <Typography component="h3" variant="h3" sx={{ fontSize: { xs: '1.35rem', sm: '1.5rem' }, mb: 0.5 }}>
                    {comment.name}
                  </Typography>
                  <MuiLink href={`mailto:${comment.email}`} sx={{ overflowWrap: 'anywhere', fontSize: '0.9rem' }}>
                    {comment.email}
                  </MuiLink>
                  <Typography component="p" sx={{ mt: 2.5, whiteSpace: 'pre-line' }}>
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
