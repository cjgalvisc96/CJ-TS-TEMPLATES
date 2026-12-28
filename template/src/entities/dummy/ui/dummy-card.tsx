import type { ReactNode } from 'react';
import type { Dummy } from '../model/dummy';

type DummyCardProps = {
  dummy: Dummy;
  /** What can be done with it: features plug in here, since an entity does not know them. */
  actions?: ReactNode;
};

export function DummyCard({ dummy, actions }: DummyCardProps) {
  return (
    <article className="border-line bg-surface flex items-center justify-between gap-4 rounded-lg border p-4">
      <div className="min-w-0">
        <h3 className="truncate font-medium">{dummy.name}</h3>
        {dummy.description && <p className="text-muted truncate text-sm">{dummy.description}</p>}
      </div>
      {actions}
    </article>
  );
}
