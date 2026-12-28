import type { Metadata } from 'next';
import { z } from 'zod';
import { LogInPage } from '@/pages/log-in';

export const metadata: Metadata = { title: 'Log in' };

const redirectParam = z.string().optional().catch(undefined);

export default async function Page({ searchParams }: PageProps<'/login'>) {
  return <LogInPage redirect={redirectParam.parse((await searchParams).redirect)} />;
}
