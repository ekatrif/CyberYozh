'use client';

import { useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MuiLink from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { CommentForm } from '@/components/comment-form';
import { commentBodySx, commentCardContentSx, commentEmailSx, commentNameSx, commentsCountSx, commentsGridSx, commentsTitleSx } from '@/components/comment-layout';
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
      <Typography component="h2" variant="h2" sx={commentsTitleSx}>
        {messages.comments} <Box component="span" sx={commentsCountSx}>({comments.length})</Box>
      </Typography>
      {comments.length === 0 ? (
        <Alert severity="info">{messages.commentsEmpty}</Alert>
      ) : (
        <Box component="ul" sx={commentsGridSx}>
          {comments.map(({ key, data: comment }) => (
            <Card component="li" key={key} variant="outlined">
              <CardContent component="article" sx={commentCardContentSx}>
                <Typography component="h3" variant="h3" sx={commentNameSx}>
                  {comment.name}
                </Typography>
                <MuiLink href={`mailto:${comment.email}`} sx={commentEmailSx}>
                  {comment.email}
                </MuiLink>
                <Typography component="p" sx={commentBodySx}>
                  {comment.body}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </>
  );
}
