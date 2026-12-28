import type { ReactNode } from 'react';

/** An error the user must notice; screen readers announce it when it appears. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="border-danger text-danger flex items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm"
    >
      {children}
    </div>
  );
}
