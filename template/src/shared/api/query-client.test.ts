import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api-error';
import { createQueryClient, shouldRetry } from './query-client';

afterEach(() => vi.unstubAllGlobals());

describe('shouldRetry', () => {
  it('retries a failure that may heal, twice', () => {
    expect(shouldRetry(0, new Error('network'))).toBe(true);
    expect(shouldRetry(1, new ApiError(503, 'busy'))).toBe(true);
    expect(shouldRetry(2, new ApiError(503, 'busy'))).toBe(false);
  });

  it('does not retry a request that the API refused', () => {
    expect(shouldRetry(0, new ApiError(404, 'missing'))).toBe(false);
  });

  it('does not retry on the server', () => {
    vi.stubGlobal('window', undefined);
    expect(shouldRetry(0, new Error('network'))).toBe(false);
  });

  it('is what the clients of the app use', () => {
    expect(createQueryClient().getDefaultOptions().queries?.retry).toBe(shouldRetry);
  });
});
