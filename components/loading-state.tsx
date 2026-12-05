import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { postCardContentSx, postCardSx, postGridSx } from '@/components/post-card-layout';
import { POSTS_PAGE_SIZE } from '@/lib/constants';

type LoadingStateProps = { text: string };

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
      <span role="status" aria-live="polite" className="visually-hidden">{text}</span>
      <Box aria-hidden="true" sx={postGridSx}>
        {Array.from({ length: POSTS_PAGE_SIZE }, (_, index) => (
          <Card key={index} variant="outlined" sx={postCardSx}>
            <CardContent sx={postCardContentSx}>
              <Skeleton animation="wave" variant="rounded" width={42} height={12} sx={{ mb: 2 }} />
              <Skeleton animation="wave" variant="rounded" width="92%" height={22} sx={{ mb: 1 }} />
              <Skeleton animation="wave" variant="rounded" width="68%" height={22} sx={{ mb: 3 }} />
              <Skeleton animation="wave" variant="rounded" height={15} sx={{ mt: 'auto', mb: 1 }} />
              <Skeleton animation="wave" variant="rounded" width="78%" height={15} />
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
