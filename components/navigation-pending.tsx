'use client';

import CircularProgress from '@mui/material/CircularProgress';
import { useLinkStatus } from 'next/link';

export function NavigationPending({ message }: { message: string }) {
  const { pending } = useLinkStatus();

  return (
    <>
      <span role="status" aria-live="polite" className="visually-hidden">
        {pending ? message : ''}
      </span>
      {pending && <CircularProgress size={16} color="inherit" aria-hidden="true" sx={{ ml: 1, verticalAlign: 'middle' }} />}
    </>
  );
}
