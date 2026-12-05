import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import MuiLink from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { commentBodySx, commentCardContentSx, commentEmailSx, commentFormButtonSx, commentFormCardSx, commentFormContentSx, commentFormDescriptionSx, commentFormGridSx, commentFormTitleSx, commentNameSx, commentsCountSx, commentsGridSx, commentsTitleSx } from '@/components/comment-layout';
import { postCardContentSx, postCardSx, postExcerptSx, postGridSx, postNumberSx, postTitleSx, showMoreButtonSx } from '@/components/post-card-layout';
import { POSTS_PAGE_SIZE } from '@/lib/constants';
import { getMessages, type Locale } from '@/lib/i18n';

type LoadingStateProps = { text: string };

function LoadingStatus({ text }: LoadingStateProps) {
  return (
    <Typography component="p" role="status" aria-live="polite" color="text.secondary" sx={{ fontWeight: 700, mb: 2 }}>
      {text}
    </Typography>
  );
}

// Keep styles for deferred API states in the first HTML chunk, before Suspense resolves.
function FeedbackStylePreload() {
  return (
    <div hidden>
      <Alert severity="info" role="none">·</Alert>
      <Alert severity="error" role="none">·</Alert>
      <Button component="a" href="/" variant="outlined" sx={{ mt: 2 }}>·</Button>
    </div>
  );
}

export function PostsLoadingState({ text }: LoadingStateProps) {
  return (
    <>
      <span role="status" aria-live="polite" className="visually-hidden">{text}</span>
      <Box aria-hidden="true" sx={{ ...postGridSx, listStyle: 'none', m: 0, p: 0 }}>
        {Array.from({ length: POSTS_PAGE_SIZE }, (_, index) => (
          <Card className="post-card" key={index} variant="outlined" sx={postCardSx}>
            <CardContent sx={postCardContentSx}>
              <Typography component="p" sx={postNumberSx}>
                <Skeleton animation="wave" variant="rounded" width={42} height={12} />
              </Typography>
              <div className="post-link">
                <Typography component="div" variant="h2" sx={postTitleSx}>
                  <Skeleton animation="wave" variant="rounded" width="92%" height={22} sx={{ mb: 1 }} />
                  <Skeleton animation="wave" variant="rounded" width="68%" height={22} />
                </Typography>
              </div>
              <Typography component="p" color="text.secondary" sx={postExcerptSx}>
                <Skeleton animation="wave" variant="rounded" height={15} sx={{ mb: 1 }} />
                <Skeleton animation="wave" variant="rounded" width="78%" height={15} />
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
      {/* The loaded list uses this MUI button variant after the stream completes. */}
      <div hidden>
        <Button variant="contained" sx={showMoreButtonSx}>{text}</Button>
      </div>
      <FeedbackStylePreload />
    </>
  );
}

export function CommentsLoadingState({ text, locale }: LoadingStateProps & { locale: Locale }) {
  const messages = getMessages(locale);
  return (
    <>
      <LoadingStatus text={text} />
      <Box aria-hidden="true">
        <Card variant="outlined" sx={commentFormCardSx}>
          <CardContent sx={commentFormContentSx}>
            <Typography component="div" variant="h2" sx={commentFormTitleSx}>
              <Skeleton animation="wave" variant="rounded" width="48%" height={32} />
            </Typography>
            <Typography component="p" color="text.secondary" sx={commentFormDescriptionSx}>
              <Skeleton animation="wave" variant="rounded" width="72%" height={16} />
            </Typography>
            <Box sx={commentFormGridSx}>
              <Skeleton animation="wave" variant="rounded" height={56} />
              <Skeleton animation="wave" variant="rounded" height={56} />
              <Skeleton animation="wave" variant="rounded" height={128} />
              <Skeleton animation="wave" variant="rounded" width={180} height={44} />
            </Box>
            {/* Register the form field styles before comments stream into the page. */}
            <div hidden>
              <Box component="form" sx={commentFormGridSx}>
                <TextField label={messages.name} autoComplete="name" required fullWidth />
                <TextField label={messages.email} type="email" autoComplete="email" required fullWidth />
                <TextField label={messages.comment} multiline minRows={4} required fullWidth />
                <Button type="submit" variant="contained" sx={commentFormButtonSx}>{messages.submitComment}</Button>
              </Box>
            </div>
          </CardContent>
        </Card>
        <Typography component="div" variant="h2" sx={commentsTitleSx}>
          <Skeleton animation="wave" variant="rounded" width="35%" height={35} />
          <Box component="span" sx={commentsCountSx}>(0)</Box>
        </Typography>
        <Box sx={commentsGridSx}>
          {Array.from({ length: 2 }, (_, index) => (
            <Card key={index} variant="outlined">
              <CardContent sx={commentCardContentSx}>
                <Typography component="div" variant="h3" sx={commentNameSx}>
                  <Skeleton animation="wave" variant="rounded" width="45%" height={26} />
                </Typography>
                <MuiLink component="span" sx={commentEmailSx}>
                  <Skeleton animation="wave" variant="rounded" width="56%" height={15} />
                </MuiLink>
                <Typography component="p" sx={commentBodySx}>
                  <Skeleton animation="wave" variant="rounded" height={17} sx={{ mb: 1 }} />
                  <Skeleton animation="wave" variant="rounded" width="74%" height={17} />
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>
      <FeedbackStylePreload />
    </>
  );
}
