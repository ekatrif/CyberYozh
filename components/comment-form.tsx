'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { ApiError, submitComment, type Comment } from '@/lib/jsonplaceholder';
import { formatApiErrorMessage, getMessages, type Locale } from '@/lib/i18n';

type FormMessage = { severity: 'error' | 'success'; text: string };
type FieldName = 'name' | 'email' | 'body';
type ValidationErrors = Partial<Record<FieldName, string>>;

export function CommentForm({
  postId,
  onSubmitted,
  locale,
}: {
  postId: number;
  onSubmitted: (comment: Comment) => void;
  locale: Locale;
}) {
  const messages = getMessages(locale);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<FormMessage | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const busy = useRef(false);
  const requestController = useRef<AbortController | null>(null);

  useEffect(() => () => requestController.current?.abort(), []);

  function clearFieldError(field: FieldName) {
    setValidationErrors((current) => ({ ...current, [field]: undefined }));
    setMessage(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) {
      return;
    }

    const input = { name: name.trim(), email: email.trim(), body: body.trim() };
    const emailField = event.currentTarget.elements.namedItem('email');
    const emailTypeMismatch = emailField instanceof HTMLInputElement && emailField.validity.typeMismatch;
    const errors: ValidationErrors = {
      name: input.name ? undefined : messages.nameRequired,
      email: !input.email ? messages.emailRequired : emailTypeMismatch ? messages.emailInvalid : undefined,
      body: input.body ? undefined : messages.commentRequired,
    };
    setValidationErrors(errors);
    const firstInvalid = (['name', 'email', 'body'] as const).find((field) => errors[field]);
    if (firstInvalid) {
      setMessage({ severity: 'error', text: messages.commentValidationError });
      const field = event.currentTarget.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    busy.current = true;
    const controller = new AbortController();
    requestController.current = controller;
    setSubmitting(true);
    setMessage(null);

    try {
      const comment = await submitComment(postId, input, controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      onSubmitted(comment);
      setName('');
      setEmail('');
      setBody('');
      setMessage({
        severity: 'success',
        text: messages.commentSuccess,
      });
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessage({
          severity: 'error',
          text: error instanceof ApiError
            ? formatApiErrorMessage(messages.commentSubmitError, error.code, locale)
            : messages.commentSubmitError,
        });
      }
    } finally {
      busy.current = false;
      requestController.current = null;
      if (!controller.signal.aborted) {
        setSubmitting(false);
      }
    }
  }

  return (
    <Card component="section" variant="outlined" sx={{ mb: { xs: 4, sm: 5 } }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 }, '&:last-child': { pb: { xs: 2.5, sm: 4 } } }}>
        <Typography component="h2" variant="h2" sx={{ fontSize: { xs: '1.65rem', sm: '2rem' }, mb: 1 }}>
          {messages.commentFormTitle}
        </Typography>
        <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
          {messages.commentFormDescription}
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate aria-busy={submitting} sx={{ display: 'grid', gap: 2.5 }}>
          <TextField
            label={messages.name}
            name="name"
            value={name}
            onChange={(event) => { setName(event.target.value); clearFieldError('name'); }}
            error={Boolean(validationErrors.name)}
            helperText={validationErrors.name}
            autoComplete="name"
            required
            fullWidth
            disabled={submitting}
          />
          <TextField
            label={messages.email}
            name="email"
            type="email"
            value={email}
            onChange={(event) => { setEmail(event.target.value); clearFieldError('email'); }}
            error={Boolean(validationErrors.email)}
            helperText={validationErrors.email}
            autoComplete="email"
            required
            fullWidth
            disabled={submitting}
          />
          <TextField
            label={messages.comment}
            name="body"
            value={body}
            onChange={(event) => { setBody(event.target.value); clearFieldError('body'); }}
            error={Boolean(validationErrors.body)}
            helperText={validationErrors.body}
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
              startIcon={submitting ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : undefined}
            >
              {submitting ? messages.submitting : messages.submitComment}
            </Button>
          </Box>
          <Box component="span" role="status" aria-live="polite" className="visually-hidden">
            {submitting ? messages.commentSubmitting : ''}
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
