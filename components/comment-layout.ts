export const commentFormCardSx = { mb: { xs: 4, sm: 5 } } as const;

export const commentFormContentSx = {
  p: { xs: 2.5, sm: 4 },
  '&:last-child': { pb: { xs: 2.5, sm: 4 } },
} as const;

export const commentFormTitleSx = { fontSize: { xs: '1.65rem', sm: '2rem' }, mb: 1 } as const;
export const commentFormDescriptionSx = { mb: 3 } as const;
export const commentFormGridSx = { display: 'grid', gap: 2.5 } as const;
export const commentFormButtonSx = { justifySelf: 'start' } as const;

export const commentsTitleSx = { fontSize: { xs: '1.8rem', sm: '2.2rem' }, mb: 3 } as const;
export const commentsCountSx = { color: 'text.secondary', fontFamily: 'inherit', fontSize: '0.65em' } as const;
export const commentsGridSx = { listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 2.5 } as const;

export const commentCardContentSx = {
  p: { xs: 2.5, sm: 3.5 },
  '&:last-child': { pb: { xs: 2.5, sm: 3.5 } },
} as const;

export const commentNameSx = { fontSize: { xs: '1.35rem', sm: '1.5rem' }, mb: 0.5 } as const;
export const commentEmailSx = { overflowWrap: 'anywhere', fontSize: '0.9rem' } as const;
export const commentBodySx = { mt: 2.5, whiteSpace: 'pre-line' } as const;
