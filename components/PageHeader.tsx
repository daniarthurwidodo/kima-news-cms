import type { ReactNode } from "react";

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4 border-b pb-3">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      {action}
    </div>
  );
}
