import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function AdminDashboardPage() {
  let metrics = {
    products: 0,
    categories: 0,
    orders: 0,
    customers: 0,
    revenue: 0,
    recentOrders: [] as Array<{ id: string; orderNumber: string; email: string; totalAmount: unknown; status: string; createdAt: Date }>,
    lowStockVariants: [] as Array<{ id: string; name: string; stockQuantity: number; product: { name: string } }>,
    databaseAvailable: true,
  };

  try {
    const [products, categories, orders, customers, revenueAggregate, recentOrders, lowStockVariants] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.order.count(),
      prisma.user.count(),
      prisma.order.aggregate({ _sum: { totalAmount: true } }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          email: true,
          totalAmount: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.productVariant.findMany({
        where: {
          trackInventory: true,
          stockQuantity: {
            lte: 5,
          },
        },
        take: 5,
        orderBy: { stockQuantity: "asc" },
        select: {
          id: true,
          name: true,
          stockQuantity: true,
          product: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

    metrics = {
      products,
      categories,
      orders,
      customers,
      revenue: Number(revenueAggregate._sum.totalAmount ?? 0),
      recentOrders,
      lowStockVariants,
      databaseAvailable: true,
    };
  } catch {
    metrics.databaseAvailable = false;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Dashboard" }]}
        description="A read-first operations overview built on the current commerce schema."
        title="Dashboard"
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard label="Products" note="Published and draft catalog entries" value={String(metrics.products)} />
        <AdminStatCard label="Categories" note="Active category tree records" value={String(metrics.categories)} />
        <AdminStatCard label="Orders" note="All order records in the database" value={String(metrics.orders)} />
        <AdminStatCard label="Revenue" note="Total of stored order amounts" value={formatCurrency(metrics.revenue)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.9fr)]">
        <AdminSectionCard description="Quick actions for the next implementation phases." title="Launchpad">
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/admin/products">Manage Products</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/admin/categories">Manage Categories</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/admin/orders">Review Orders</Link>
            </Button>
          </div>
        </AdminSectionCard>

        <AdminSectionCard description="Current environment readiness for admin operations." title="Readiness">
          <div className="space-y-3 text-sm text-foreground/72">
            <p>Authentication: Admin-only route guard enabled.</p>
            <p>Storefront: Public UI unchanged.</p>
            <p>Database: {metrics.databaseAvailable ? "Querying successfully." : "Unavailable right now; admin pages stay readable without data."}</p>
          </div>
        </AdminSectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminSectionCard description="Most recent orders captured in the schema." title="Recent Orders">
          {metrics.recentOrders.length ? (
            <div className="space-y-3">
              {metrics.recentOrders.map((order) => (
                <div className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3" key={order.id}>
                  <div>
                    <p className="font-medium text-foreground">{order.orderNumber}</p>
                    <p className="text-sm text-foreground/70">{order.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{formatCurrency(Number(order.totalAmount))}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-foreground/72">No orders available yet.</p>
          )}
        </AdminSectionCard>

        <AdminSectionCard description="Variant inventory that likely needs attention first." title="Low Stock Variants">
          {metrics.lowStockVariants.length ? (
            <div className="space-y-3">
              {metrics.lowStockVariants.map((variant) => (
                <div className="flex items-center justify-between gap-4 rounded-xl border px-4 py-3" key={variant.id}>
                  <div>
                    <p className="font-medium text-foreground">{variant.product.name}</p>
                    <p className="text-sm text-foreground/70">{variant.name}</p>
                  </div>
                  <p className="text-sm font-medium text-foreground">{variant.stockQuantity} left</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-foreground/72">No low-stock variants found or inventory data is unavailable.</p>
          )}
        </AdminSectionCard>
      </div>
    </div>
  );
}
