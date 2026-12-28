import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import { paginated, request } from '@/shared/api';
import { dummySchema } from '../model/dummy';

export const DUMMIES_PER_PAGE = 10;

/** Every read of dummies: its cache key and its request, defined together. */
export const dummyQueries = {
  all: () => ['dummies'] as const,
  list: (page: number) =>
    queryOptions({
      queryKey: [...dummyQueries.all(), 'list', page],
      queryFn: ({ signal }) =>
        request(paginated(dummySchema), '/v1/dummies', {
          query: { limit: DUMMIES_PER_PAGE, offset: (page - 1) * DUMMIES_PER_PAGE },
          signal,
        }),
      placeholderData: keepPreviousData,
    }),
};
