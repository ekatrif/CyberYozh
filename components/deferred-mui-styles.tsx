import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { commentFormButtonSx } from '@/components/comment-layout';
import { showMoreButtonSx } from '@/components/post-card-layout';

// Suspense can stream the loaded UI after the head is sent. Render the MUI variants
// used by that UI in the fallback so Emotion includes their styles in the head.
export function DeferredMuiStyles({ page }: { page: 'posts' | 'comments' }) {
  return (
    <div hidden aria-hidden="true">
      <Alert severity="info">·</Alert>
      <Alert severity="error">·</Alert>
      <Button component="a" href="/" variant="outlined" sx={{ mt: 2 }}>·</Button>
      {page === 'posts' ? (
        <Button variant="contained" sx={showMoreButtonSx}>·</Button>
      ) : (
        <>
          <TextField label="·" required fullWidth />
          <TextField label="·" multiline minRows={4} required fullWidth />
          <Button type="submit" variant="contained" sx={commentFormButtonSx}>·</Button>
        </>
      )}
    </div>
  );
}
