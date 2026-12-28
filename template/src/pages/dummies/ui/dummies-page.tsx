import { CreateDummyForm } from '@/features/create-dummy';
import { DummyList } from './dummy-list';

export function DummiesPage({ page }: { page: number }) {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Dummies</h1>
      <CreateDummyForm />
      <DummyList page={page} />
    </main>
  );
}
