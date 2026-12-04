import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <Box sx={{ mb: { xs: 3.5, sm: 5 } }}>
      <Typography component="p" sx={{ color: 'primary.main', fontSize: '0.76rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', mb: 1.5 }}>
        {eyebrow}
      </Typography>
      <Typography component="h1" variant="h1" sx={{ fontSize: { xs: '2.45rem', sm: '3.65rem' }, '@media (max-width: 360px)': { fontSize: '2.1rem' }, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      {description && (
        <Typography component="p" color="text.secondary" sx={{ fontSize: { xs: '1rem', sm: '1.125rem' }, mt: 2 }}>
          {description}
        </Typography>
      )}
    </Box>
  );
}
