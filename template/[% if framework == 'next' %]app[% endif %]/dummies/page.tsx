import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { z } from 'zod';
import { dummyQueries } from '@/entities/dummy';
import { DummiesPage } from '@/pages/dummies';
import { createQueryClient } from '@/shared/api';

export const metadata: Metadata = { title: 'Dummies' };

const pageParam = z.coerce.number().int().positive().catch(1);

export default async function Page({ searchParams }: PageProps<'/dummies'>) {
  const page = pageParam.parse((await searchParams).page);
  // Rendered with its data. If the API fails here, the browser asks again and shows the error.
  const queryClient = createQueryClient();
  await queryClient.prefetchQuery(dummyQueries.list(page));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <DummiesPage page={page} />
    </HydrationBoundary>
  );
}
