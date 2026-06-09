import type { ReactNode } from "react";

import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import type { Session } from "next-auth";

export function AdminShell({ children, session }: { children: ReactNode; session: Session }) {
  return (
    <div className="bg-secondary/30">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] max-w-[1600px] gap-6 px-4 py-6 md:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8">
        <AdminSidebar />
        <div className="min-w-0">
          <AdminTopbar session={session} />
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
