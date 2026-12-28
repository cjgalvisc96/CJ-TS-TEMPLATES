import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api-error';

const MAX_RETRIES = 2;

/** Retries what may heal by itself: not a 4xx, and not on a server that a visitor waits for. */
export function shouldRetry(failures: number, error: Error) {
  if (typeof window === 'undefined') return false;
  if (error instanceof ApiError && error.status < 500) return false;
  return failures < MAX_RETRIES;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: shouldRetry } },
  });
}
