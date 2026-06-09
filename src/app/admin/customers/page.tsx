import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { buildSearchHref, readPageParam, readStringParam, type SearchParams } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const pageSize = 12;

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolved = await searchParams;
  const q = readStringParam(resolved.q);
  const role = readStringParam(resolved.role);
  const page = readPageParam(resolved.page);
  const queryString = new URLSearchParams();

  if (q) {
    queryString.set("q", q);
  }

  if (role) {
    queryString.set("role", role);
  }

  let customers: Array<{
    id: string;
    name: string | null;
    email: string;
    role: string;
    createdAt: Date;
    _count: { orders: number; wishlist: number; addresses: number };
  }> = [];
  let total = 0;
  let databaseAvailable = true;

  try {
    const where = {
      ...(q
        ? {
            OR: [{ name: { contains: q } }, { email: { contains: q } }],
          }
        : {}),
      ...(role ? { role: role as "CUSTOMER" | "ADMIN" } : {}),
    };

    [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              orders: true,
              wishlist: true,
              addresses: true,
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);
  } catch {
    databaseAvailable = false;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[{ href: "/admin/dashboard", label: "Admin" }, { label: "Customers" }]}
        description="User directory with role filter and basic order/wishlist visibility."
        title="Customers"
      />

      <AdminSectionCard description="Filter by user role or search by name/email." title="Filters">
        <form className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_auto]" method="GET">
          <input className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={q} name="q" placeholder="Search customer name or email" />
          <select className="h-10 rounded-lg border bg-background px-3 text-sm" defaultValue={role} name="role">
            <option value="">All roles</option>
            <option value="CUSTOMER">Customer</option>
            <option value="ADMIN">Admin</option>
          </select>
          <button className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground" type="submit">
            Apply
          </button>
        </form>
      </AdminSectionCard>

      <AdminSectionCard description={`${total} matching users`} title="Customer List">
        {!databaseAvailable ? (
          <AdminEmptyState description="The database is currently unavailable." title="Database unavailable" />
        ) : customers.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                <tr>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium">Role</th>
                  <th className="pb-3 font-medium">Orders</th>
                  <th className="pb-3 font-medium">Wishlist</th>
                  <th className="pb-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr className="border-t" key={customer.id}>
                    <td className="py-4">
                      <Link className="font-medium text-foreground" href={`/admin/customers/${customer.id}`}>
                        {customer.name || "Unnamed customer"}
                      </Link>
                      <p className="mt-1 text-xs text-foreground/60">{customer.email}</p>
                    </td>
                    <td className="py-4 text-foreground/72">{customer.role}</td>
                    <td className="py-4 text-foreground/72">{customer._count.orders}</td>
                    <td className="py-4 text-foreground/72">{customer._count.wishlist}</td>
                    <td className="py-4 text-foreground/72">{customer.createdAt.toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <AdminEmptyState description="No users match the current filters." title="No customers found" />
        )}
      </AdminSectionCard>

      <AdminPagination page={page} pathname="/admin/customers" searchParams={queryString} totalPages={totalPages} />
    </div>
  );
}
