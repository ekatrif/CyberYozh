import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';

type LoadingStateProps = { text: string };

const VISIBLE_POST_PLACEHOLDERS = 4;

function LoadingStatus({ text }: LoadingStateProps) {
  return (
    <Typography component="p" role="status" aria-live="polite" color="text.secondary" sx={{ fontWeight: 700, mb: 2 }}>
      {text}
    </Typography>
  );
}

export function PostsLoadingState({ text }: LoadingStateProps) {
  return (
    <>
      <LoadingStatus text={text} />
      <Box
        aria-hidden="true"
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: { xs: 2, sm: 2.5 } }}
      >
        {Array.from({ length: VISIBLE_POST_PLACEHOLDERS }, (_, index) => (
          <Card key={index} variant="outlined" sx={{ minWidth: 0, height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.5, sm: 3 }, '&:last-child': { pb: { xs: 2.5, sm: 3 } }, minHeight: 205, display: 'flex', flexDirection: 'column' }}>
              <Skeleton animation="wave" variant="rounded" width={42} height={12} sx={{ mb: 2 }} />
              <Skeleton animation="wave" variant="rounded" width="92%" height={22} sx={{ mb: 1 }} />
              <Skeleton animation="wave" variant="rounded" width="68%" height={22} sx={{ mb: 3 }} />
              <Box sx={{ mt: 'auto', display: 'grid', gap: 1 }}>
                <Skeleton animation="wave" variant="rounded" height={15} />
                <Skeleton animation="wave" variant="rounded" width="78%" height={15} />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    </>
  );
}

export function CommentsLoadingState({ text }: LoadingStateProps) {
  return (
    <>
      <LoadingStatus text={text} />
      <Box aria-hidden="true">
        <Card component="section" variant="outlined" sx={{ mb: { xs: 4, sm: 5 } }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 }, '&:last-child': { pb: { xs: 2.5, sm: 4 } } }}>
            <Skeleton animation="wave" variant="rounded" width="48%" height={32} sx={{ mb: 1.5 }} />
            <Skeleton animation="wave" variant="rounded" width="72%" height={16} sx={{ mb: 3 }} />
            <Box sx={{ display: 'grid', gap: 2.5 }}>
              <Skeleton animation="wave" variant="rounded" height={56} />
              <Skeleton animation="wave" variant="rounded" height={56} />
              <Skeleton animation="wave" variant="rounded" height={128} />
              <Skeleton animation="wave" variant="rounded" width={180} height={44} />
            </Box>
          </CardContent>
        </Card>
        <Skeleton animation="wave" variant="rounded" width="35%" height={35} sx={{ mb: 3 }} />
        <Box sx={{ display: 'grid', gap: 2.5 }}>
          {Array.from({ length: 2 }, (_, index) => (
            <Card key={index} variant="outlined">
              <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, '&:last-child': { pb: { xs: 2.5, sm: 3.5 } } }}>
                <Skeleton animation="wave" variant="rounded" width="45%" height={26} sx={{ mb: 1 }} />
                <Skeleton animation="wave" variant="rounded" width="56%" height={15} sx={{ mb: 3 }} />
                <Skeleton animation="wave" variant="rounded" height={17} sx={{ mb: 1 }} />
                <Skeleton animation="wave" variant="rounded" width="74%" height={17} />
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>
    </>
  );
}
