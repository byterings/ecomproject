import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function AdminSectionCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border bg-card", className)}>
      <div className="border-b px-5 py-4">
        <h2 className="text-lg font-medium text-foreground">{title}</h2>
        {description ? <p className="mt-1 text-sm text-foreground/72">{description}</p> : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
