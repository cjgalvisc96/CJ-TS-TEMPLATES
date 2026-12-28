import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dummyQueries, dummySchema } from '@/entities/dummy';
import { request } from '@/shared/api';
import type { CreateDummyInput } from '../model/schema';

export function useCreateDummy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDummyInput) =>
      request(dummySchema, '/dummies', { method: 'POST', body: input }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dummyQueries.all() }),
  });
}
