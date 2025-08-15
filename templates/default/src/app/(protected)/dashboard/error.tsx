'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Dashboard error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center">
      <h2 className="text-lg font-semibold">Dashboard Error</h2>
      <p className="text-muted-foreground mb-4">Failed to load dashboard</p>
      <Button onClick={() => reset()}>
        Try again
      </Button>
    </div>
  );
}