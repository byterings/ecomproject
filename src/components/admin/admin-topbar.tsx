import type { Session } from "next-auth";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { adminSignOut } from "@/lib/admin";

export function AdminTopbar({ session }: { session: Session }) {
  return (
    <div className="rounded-2xl border bg-card px-5 py-4">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">Control Panel</p>
          <p className="mt-1 text-sm text-foreground/72">Manage catalog, orders, customers, and content without changing the storefront design.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-full border px-3 py-1 text-sm text-foreground/72">
            {session.user.name || session.user.email} · {session.user.role}
          </div>
          <Button asChild size="sm" variant="ghost">
            <Link href="/">View Store</Link>
          </Button>
          <form action={adminSignOut}>
            <Button size="sm" type="submit">
              Sign Out
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
