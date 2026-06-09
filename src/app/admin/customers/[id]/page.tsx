import { notFound } from "next/navigation";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { prisma } from "@/lib/prisma";

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let customer:
    | {
        name: string | null;
        email: string;
        role: string;
        createdAt: Date;
        addresses: Array<{ id: string; fullName: string; city: string; state: string; country: string; type: string }>;
        orders: Array<{ id: string; orderNumber: string; totalAmount: unknown; status: string }>;
      }
    | null = null;
  let databaseAvailable = true;

  try {
    customer = await prisma.user.findUnique({
      where: { id },
      include: {
        addresses: true,
        orders: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });
  } catch {
    databaseAvailable = false;
  }

  if (!databaseAvailable) {
    return <AdminEmptyState description="The database is currently unavailable for customer detail lookup." title="Database unavailable" />;
  }

  if (!customer) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/customers", label: "Customers" },
          { label: customer.name || customer.email },
        ]}
        description="Read-only customer profile compiled from the current user, address, and order models."
        title={customer.name || "Customer"}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <AdminSectionCard title="Profile">
          <dl className="grid gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-1 text-foreground">{customer.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Role</dt>
              <dd className="mt-1 text-foreground">{customer.role}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Joined</dt>
              <dd className="mt-1 text-foreground">{customer.createdAt.toLocaleDateString("en-IN")}</dd>
            </div>
          </dl>
        </AdminSectionCard>

        <AdminSectionCard title="Addresses">
          {customer.addresses.length ? (
            <div className="space-y-3">
              {customer.addresses.map((address) => (
                <div className="rounded-xl border px-4 py-3 text-sm" key={address.id}>
                  <p className="font-medium text-foreground">{address.fullName}</p>
                  <p className="mt-1 text-foreground/72">
                    {address.city}, {address.state}, {address.country}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.2em] text-muted-foreground">{address.type}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-foreground/72">No addresses stored.</p>
          )}
        </AdminSectionCard>
      </div>

      <AdminSectionCard title="Recent Orders">
        {customer.orders.length ? (
          <div className="space-y-3">
            {customer.orders.map((order) => (
              <div className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm" key={order.id}>
                <p className="font-medium text-foreground">{order.orderNumber}</p>
                <p className="text-foreground/72">
                  {order.status} · Rs. {Number(order.totalAmount).toLocaleString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-foreground/72">No orders found for this customer.</p>
        )}
      </AdminSectionCard>
    </div>
  );
}
