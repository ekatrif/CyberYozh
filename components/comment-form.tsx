'use client';

import { useRef, useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { submitComment, type Comment } from '@/lib/jsonplaceholder';

type FormMessage = { severity: 'error' | 'success'; text: string };

export function CommentForm({
  postId,
  onSubmitted,
}: {
  postId: number;
  onSubmitted: (comment: Comment) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<FormMessage | null>(null);
  const busy = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) {
      return;
    }

    const input = { name: name.trim(), email: email.trim(), body: body.trim() };
    if (!input.name || !input.email || !input.body) {
      setMessage({ severity: 'error', text: 'Заполните имя, электронную почту и текст комментария.' });
      return;
    }

    busy.current = true;
    setSubmitting(true);
    setMessage(null);

    try {
      const comment = await submitComment(postId, input);
      onSubmitted(comment);
      setName('');
      setEmail('');
      setBody('');
      setMessage({
        severity: 'success',
        text: 'Комментарий добавлен.',
      });
    } catch {
      setMessage({ severity: 'error', text: 'Не удалось отправить комментарий. Попробуйте ещё раз.' });
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Card component="section" variant="outlined" sx={{ mb: { xs: 4, sm: 5 } }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 }, '&:last-child': { pb: { xs: 2.5, sm: 4 } } }}>
        <Typography component="h2" variant="h2" sx={{ fontSize: { xs: '1.65rem', sm: '2rem' }, mb: 1 }}>
          Оставить комментарий
        </Typography>
        <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
          Поделитесь мнением о публикации.
        </Typography>
        <Box component="form" onSubmit={handleSubmit} aria-busy={submitting} sx={{ display: 'grid', gap: 2.5 }}>
          <TextField
            label="Имя"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
            fullWidth
            disabled={submitting}
          />
          <TextField
            label="Электронная почта"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            fullWidth
            disabled={submitting}
          />
          <TextField
            label="Комментарий"
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            multiline
            minRows={4}
            required
            fullWidth
            disabled={submitting}
          />
          <Box>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
              sx={{ minHeight: 44 }}
              startIcon={submitting ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : undefined}
            >
              {submitting ? 'Отправка…' : 'Отправить комментарий'}
            </Button>
          </Box>
          <Box component="span" role="status" aria-live="polite" className="visually-hidden">
            {submitting ? 'Комментарий отправляется' : ''}
          </Box>
          {message && (
            <Alert severity={message.severity} role={message.severity === 'success' ? 'status' : 'alert'}>
              {message.text}
            </Alert>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
