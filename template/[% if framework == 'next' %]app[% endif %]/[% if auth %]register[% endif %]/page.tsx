import type { Metadata } from 'next';
import { z } from 'zod';
import { RegisterPage } from '@/pages/register';

export const metadata: Metadata = { title: 'Create an account' };

const redirectParam = z.string().optional().catch(undefined);

export default async function Page({ searchParams }: PageProps<'/register'>) {
  return <RegisterPage redirect={redirectParam.parse((await searchParams).redirect)} />;
}
