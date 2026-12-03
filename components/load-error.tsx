import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

export function LoadError({ message, retryHref }: { message: string; retryHref: string }) {
  return (
    <>
      <Alert severity="error">{message}</Alert>
      <Button component="a" href={retryHref} variant="outlined" sx={{ mt: 2, minHeight: 44 }}>
        Повторить загрузку
      </Button>
    </>
  );
}
