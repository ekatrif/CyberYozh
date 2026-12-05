export const postGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
  gap: { xs: 2, sm: 2.5 },
} as const;

export const postCardSx = { minWidth: 0, height: '100%' } as const;

export const postCardContentSx = {
  p: { xs: 2.5, sm: 3 },
  '&:last-child': { pb: { xs: 2.5, sm: 3 } },
  // Reserve the same space for placeholders and the longest first-page excerpts.
  minHeight: {
    xs: 'clamp(205px, calc(508px - 54vw), 380px)',
    sm: 205,
    md: 265,
  },
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
} as const;
