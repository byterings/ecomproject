import type { ReactNode } from "react";

export function AdminEmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <h2 className="text-xl font-medium text-foreground">{title}</h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm text-foreground/72">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
