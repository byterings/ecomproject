import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { buildSearchHref, readPageParam, readStringParam, type SearchParams } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const pageSize = 12;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolved = await searchParams;
  const q = readStringParam(resolved.q);
  const status = readStringParam(resolved.status);
  const page = readPageParam(resolved.page);
  const queryString = new URLSearchParams();

  if (q) {
    queryString.set("q", q);
  }

  if (status) {
    queryString.set("status", status);
  }

  let orders: Array<{
    id: string;
    orderNumber: string;
    email: string;
    status: string;
    paymentStatus: string;
    totalAmount: unknown;
    createdAt: Date;
  }> = [];
  let total = 0;
  let databaseAvailable = true;

  try {
    const where = {
      ...(q
        ? {
            OR: [{ orderNumber: { contains: q } }, { email: { contains: q } }],
          }
        : {}),
      ...(status ? { status: status as "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "REFUNDED" } : {}),
    };

    [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          email: true,
          status: true,
          paymentStatus: true,
          totalAmount: true,
          createdAt: true,
        },
      }),
      prisma.order.count({ where }),
    ]);
  } catch {
    databaseAvailable = false;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Orders" }]}
        description="Operational order view with search, status filter, and pagination."
        title="Orders"
      />

      <AdminSectionCard description="Filter by order number, email, or status." title="Filters">
        <form className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]" method="GET">
          <input className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={q} name="q" placeholder="Search order number or email" />
          <select className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={status} name="status">
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
          </select>
          <button className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground" type="submit">
            Apply
          </button>
        </form>
      </AdminSectionCard>

      <AdminSectionCard description={`${total} matching orders`} title="Order List">
        {!databaseAvailable ? (
          <AdminEmptyState description="The database is currently unavailable." title="Database unavailable" />
        ) : orders.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">Order</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Payment</th>
                  <th className="pb-3 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr className="border-t" key={order.id}>
                    <td className="py-4">
                      <Link className="font-medium text-foreground" href={`/admin/orders/${order.id}`}>
                        {order.orderNumber}
                      </Link>
                      <p className="mt-1 text-xs text-foreground/60">{order.createdAt.toLocaleDateString("en-IN")}</p>
                    </td>
                    <td className="py-4 text-foreground/72">{order.email}</td>
                    <td className="py-4 text-foreground/72">{order.status}</td>
                    <td className="py-4 text-foreground/72">{order.paymentStatus}</td>
                    <td className="py-4 text-foreground/72">Rs. {Number(order.totalAmount).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmptyState description="No orders match the current filters." title="No orders found" />
        )}
      </AdminSectionCard>

      <AdminPagination page={page} pathname="/admin/orders" searchParams={queryString} totalPages={totalPages} />
    </div>
  );
}
