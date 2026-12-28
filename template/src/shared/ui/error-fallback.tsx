import { Alert } from './alert';
import { Button } from './button';

/** What replaces a page that crashed. */
export function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Alert>
        Something went wrong.
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </Alert>
    </main>
  );
}
