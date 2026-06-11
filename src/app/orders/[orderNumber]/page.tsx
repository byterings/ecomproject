import { auth } from "@/auth";
import { Container } from "@/components/layout/container";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ email?: string }>;
}) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const session = await auth();

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      coupons: true,
    },
  });

  if (!order) {
    notFound();
  }

  const canAccess =
    session?.user?.role === "ADMIN" ||
    (session?.user?.id && order.userId === session.user.id) ||
    (query.email && query.email === order.email);

  if (!canAccess) {
    notFound();
  }

  return (
    <Container className="pt-12 md:pt-16">
      <div className="rounded-2xl border bg-card p-6">
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Order Confirmed</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground md:text-5xl">{order.orderNumber}</h1>
        <p className="mt-4 text-sm text-foreground/72">A confirmation has been prepared for {order.email}. This order has been created successfully.</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-medium text-foreground">Items</h2>
          <div className="mt-5 space-y-4">
            {order.items.map((item) => (
              <div className="flex items-start justify-between gap-4 text-sm" key={item.id}>
                <div>
                  <p className="font-medium text-foreground">{item.productName}</p>
                  <p className="text-foreground/70">
                    {item.variantName || "Base product"} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-foreground/72">{formatCurrency(Number(item.totalPrice))}</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-medium text-foreground">Summary</h2>
          <div className="mt-5 space-y-3 text-sm text-foreground/72">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(Number(order.subtotalAmount))}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Discount</span>
              <span>- {formatCurrency(Number(order.discountAmount))}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Shipping</span>
              <span>{formatCurrency(Number(order.shippingAmount))}</span>
            </div>
            <div className="flex items-center justify-between border-t pt-3 text-base font-medium text-foreground">
              <span>Total</span>
              <span>{formatCurrency(Number(order.totalAmount))}</span>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}
