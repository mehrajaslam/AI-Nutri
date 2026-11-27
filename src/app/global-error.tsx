'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global application error:', error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-lg border bg-card p-6 text-card-foreground shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-destructive">
            Something went wrong
          </h2>
          <p className="text-sm text-muted-foreground">
            {error.message || 'A critical application error occurred.'}
          </p>
          <Button onClick={() => reset()} className="w-full">
            Try again
          </Button>
        </div>
      </body>
    </html>
  );
}
