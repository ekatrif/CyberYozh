'use client';

import Button from '@mui/material/Button';
import Link from 'next/link';
import { NavigationPending } from '@/components/navigation-pending';

export function NavigationButton({ href, label, pendingMessage }: {
  href: string;
  label: string;
  pendingMessage: string;
}) {
  return (
    <Button component={Link} href={href} prefetch={false} variant="contained">
      {label}
      <NavigationPending message={pendingMessage} />
    </Button>
  );
}
