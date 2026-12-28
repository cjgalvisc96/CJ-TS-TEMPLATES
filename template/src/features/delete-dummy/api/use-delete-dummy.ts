import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { dummyQueries } from '@/entities/dummy';
import { request } from '@/shared/api';

export function useDeleteDummy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      request(z.undefined(), `/v1/dummies/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dummyQueries.all() }),
  });
}
