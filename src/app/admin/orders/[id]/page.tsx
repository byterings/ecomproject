import { notFound } from "next/navigation";

import { AdminEmptyState } from "@/components/admin/admin-empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSectionCard } from "@/components/admin/admin-section-card";
import { prisma } from "@/lib/prisma";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let order:
    | {
        orderNumber: string;
        email: string;
        status: string;
        paymentStatus: string;
        fulfillmentStatus: string;
        totalAmount: unknown;
        shippingName: string;
        shippingLine1: string;
        shippingLine2: string | null;
        shippingCity: string;
        shippingState: string;
        shippingPostalCode: string;
        shippingCountry: string;
        items: Array<{ id: string; productName: string; variantName: string | null; quantity: number; totalPrice: unknown }>;
      }
    | null = null;
  let databaseAvailable = true;

  try {
    order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });
  } catch {
    databaseAvailable = false;
  }

  if (!databaseAvailable) {
    return <AdminEmptyState description="The database is currently unavailable for order detail lookup." title="Database unavailable" />;
  }

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        breadcrumbs={[
          { href: "/admin/dashboard", label: "Admin" },
          { href: "/admin/orders", label: "Orders" },
          { label: order.orderNumber },
        ]}
        description="Read-only order detail view. Fulfillment and payment editing can land later without changing this shell."
        title={order.orderNumber}
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <AdminSectionCard title="Order Items">
          <div className="space-y-3">
            {order.items.map((item) => (
              <div className="flex items-center justify-between rounded-xl border px-4 py-3 text-sm" key={item.id}>
                <div>
                  <p className="font-medium text-foreground">{item.productName}</p>
                  <p className="text-foreground/70">{item.variantName || "Base product"} · Qty {item.quantity}</p>
                </div>
                <p className="text-foreground/72">Rs. {Number(item.totalPrice).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
        </AdminSectionCard>
        <AdminSectionCard title="Order Summary">
          <dl className="grid gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Customer</dt>
              <dd className="mt-1 text-foreground">{order.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="mt-1 text-foreground">{order.status}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="mt-1 text-foreground">{order.paymentStatus}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Fulfillment</dt>
              <dd className="mt-1 text-foreground">{order.fulfillmentStatus}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Total</dt>
              <dd className="mt-1 text-foreground">Rs. {Number(order.totalAmount).toLocaleString("en-IN")}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Ship To</dt>
              <dd className="mt-1 text-foreground">
                {order.shippingName}, {order.shippingLine1}
                {order.shippingLine2 ? `, ${order.shippingLine2}` : ""}
                {`, ${order.shippingCity}, ${order.shippingState}, ${order.shippingPostalCode}, ${order.shippingCountry}`}
              </dd>
            </div>
          </dl>
        </AdminSectionCard>
      </div>
    </div>
  );
}
