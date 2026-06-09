import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export default async function CouponsPage() {
  let coupons: Array<{
    id: string;
    code: string;
    discountType: string;
    discountValue: unknown;
    usedCount: number;
    usageLimit: number | null;
    isActive: boolean;
  }> = [];
  let databaseAvailable = true;

  try {
    coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        code: true,
        discountType: true,
        discountValue: true,
        usedCount: true,
        usageLimit: true,
        isActive: true,
      },
    });
  } catch {
    databaseAvailable = false;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        action={
          <Button asChild variant="ghost">
            <Link href="/admin/settings">Coupon Rules</Link>
          </Button>
        }
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Coupons" }]}
        description="Coupon visibility is supported by the current schema; CRUD can be added on top of this page next."
        title="Coupons"
      />

      <AdminSectionCard description={`${coupons.length} coupon records`} title="Coupon List">
        {!databaseAvailable ? (
          <AdminEmptyState description="The database is currently unavailable." title="Database unavailable" />
        ) : coupons.length ? (
          <div className="space-y-3">
            {coupons.map((coupon) => (
              <div className="flex flex-col gap-2 rounded-xl border px-4 py-3 text-sm md:flex-row md:items-center md:justify-between" key={coupon.id}>
                <div>
                  <p className="font-medium text-foreground">{coupon.code}</p>
                  <p className="mt-1 text-foreground/72">
                    {coupon.discountType} · {Number(coupon.discountValue)}
                  </p>
                </div>
                <div className="text-foreground/72">
                  Used {coupon.usedCount}
                  {coupon.usageLimit ? ` / ${coupon.usageLimit}` : ""}
                  {` · ${coupon.isActive ? "Active" : "Inactive"}`}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <AdminEmptyState description="No coupons have been created yet." title="No coupons found" />
        )}
      </AdminSectionCard>
    </div>
  );
}
