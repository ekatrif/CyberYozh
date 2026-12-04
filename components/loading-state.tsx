import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export function LoadingState({ text }: { text: string }) {
  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{ p: { xs: 2.5, sm: 3.5 }, border: 1, borderColor: 'divider', borderRadius: 3, bgcolor: 'background.paper', boxShadow: '0 8px 26px rgba(36, 42, 50, 0.035)' }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2.5 }}>
        <Box className="loading-emblem" aria-hidden="true" sx={{ bgcolor: 'action.hover' }}>
          <Box className="loading-emblem-ring" sx={{ borderColor: 'divider', borderTopColor: 'primary.main' }} />
          <Box className="loading-emblem-letter" sx={{ color: 'primary.main' }}>P</Box>
        </Box>
        <Typography component="p" sx={{ fontSize: { xs: '1.05rem', sm: '1.18rem' }, fontWeight: 800, lineHeight: 1.4 }}>
          {text}
        </Typography>
      </Box>
      <Box aria-hidden="true" sx={{ display: 'grid', gap: 1.2, mt: 3 }}>
        <Box className="loading-line" sx={{ width: '88%' }} />
        <Box className="loading-line" sx={{ width: '68%' }} />
        <Box className="loading-line" sx={{ width: '42%' }} />
      </Box>
    </Box>
  );
}
