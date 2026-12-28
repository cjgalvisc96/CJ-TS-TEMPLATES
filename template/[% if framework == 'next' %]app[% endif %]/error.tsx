'use client';

import { ErrorFallback } from '@/shared/ui';

export default function ErrorBoundary({ reset }: { error: Error; reset: () => void }) {
  return <ErrorFallback onRetry={reset} />;
}
