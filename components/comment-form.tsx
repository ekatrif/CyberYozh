'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { commentFormButtonSx, commentFormCardSx, commentFormContentSx, commentFormDescriptionSx, commentFormGridSx, commentFormTitleSx } from '@/components/comment-layout';
import { ApiError, submitComment, type Comment, type NewComment } from '@/lib/jsonplaceholder';
import { formatApiErrorMessage, getMessages, type Locale } from '@/lib/i18n';

type FormMessage = { severity: 'error' | 'success'; text: string };
type CommentFormProps = {
  postId: number;
  onSubmitted: (comment: Comment) => void;
  locale: Locale;
};

export function CommentForm({ postId, onSubmitted, locale }: CommentFormProps) {
  const messages = getMessages(locale);
  const [message, setMessage] = useState<FormMessage | null>(null);
  const requestController = useRef<AbortController | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewComment>({
    defaultValues: { name: '', email: '', body: '' },
  });
  const { ref: nameRef, ...nameField } = register('name', {
    required: messages.nameRequired,
    setValueAs: (value: string) => value.trim(),
    onChange: () => setMessage(null),
  });
  const { ref: emailRef, ...emailField } = register('email', {
    required: messages.emailRequired,
    pattern: { value: /^[^\s@]+@[^\s@]+$/, message: messages.emailInvalid },
    setValueAs: (value: string) => value.trim(),
    onChange: () => setMessage(null),
  });
  const { ref: bodyRef, ...bodyField } = register('body', {
    required: messages.commentRequired,
    setValueAs: (value: string) => value.trim(),
    onChange: () => setMessage(null),
  });

  useEffect(() => () => requestController.current?.abort(), []);

  async function submit(values: NewComment) {
    if (requestController.current) {
      return;
    }

    const controller = new AbortController();
    requestController.current = controller;
    setMessage(null);

    try {
      const comment = await submitComment(postId, values, controller.signal);
      if (controller.signal.aborted) {
        return;
      }
      onSubmitted(comment);
      reset();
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
      requestController.current = null;
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    void handleSubmit(submit, () => setMessage({ severity: 'error', text: messages.commentValidationError }))(event);
  }

  return (
    <Card component="section" variant="outlined" sx={commentFormCardSx}>
      <CardContent sx={commentFormContentSx}>
        <Typography component="h2" variant="h2" sx={commentFormTitleSx}>
          {messages.commentFormTitle}
        </Typography>
        <Typography component="p" color="text.secondary" sx={commentFormDescriptionSx}>
          {messages.commentFormDescription}
        </Typography>
        <Box
          component="form"
          onSubmit={onSubmit}
          noValidate
          aria-busy={isSubmitting}
          sx={commentFormGridSx}
        >
          <TextField
            label={messages.name}
            {...nameField}
            inputRef={nameRef}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            autoComplete="name"
            required
            fullWidth
            disabled={isSubmitting}
          />
          <TextField
            label={messages.email}
            {...emailField}
            inputRef={emailRef}
            type="email"
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            autoComplete="email"
            required
            fullWidth
            disabled={isSubmitting}
          />
          <TextField
            label={messages.comment}
            {...bodyField}
            inputRef={bodyRef}
            error={Boolean(errors.body)}
            helperText={errors.body?.message}
            multiline
            minRows={4}
            required
            fullWidth
            disabled={isSubmitting}
          />
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            startIcon={isSubmitting ? <CircularProgress size={18} color="inherit" aria-hidden="true" /> : undefined}
            sx={commentFormButtonSx}
          >
            {isSubmitting ? messages.submitting : messages.submitComment}
          </Button>
          <span role="status" aria-live="polite" className="visually-hidden">
            {isSubmitting ? messages.commentSubmitting : ''}
          </span>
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
