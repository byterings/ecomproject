"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useCartState } from "@/components/commerce/cart-provider";
import { Button } from "@/components/ui/button";

type CheckoutPayload = {
  cart: {
    items: Array<{
      id: string;
      quantity: number;
      product: {
        name: string;
        slug: string;
        basePrice: number;
      };
      variant: {
        name: string;
        price: number;
      } | null;
    }>;
  };
  coupon: { code: string } | null;
  totals: {
    subtotal: number;
    discount?: number;
    total?: number;
  };
};

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export function CheckoutForm() {
  const router = useRouter();
  const { refreshCart } = useCartState();
  const [payload, setPayload] = useState<CheckoutPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [form, setForm] = useState({
    email: "",
    phone: "",
    shippingName: "",
    shippingLine1: "",
    shippingLine2: "",
    shippingCity: "",
    shippingState: "",
    shippingPostalCode: "",
    shippingCountry: "India",
    billingName: "",
    billingLine1: "",
    billingLine2: "",
    billingCity: "",
    billingState: "",
    billingPostalCode: "",
    billingCountry: "India",
  });

  useEffect(() => {
    async function loadCheckout() {
      setLoading(true);
      const response = await fetch("/api/cart", { cache: "no-store" });
      const data = (await response.json()) as CheckoutPayload;
      setPayload(data);
      setLoading(false);
    }

    void loadCheckout();
  }, []);

  function updateField(key: keyof typeof form, value: string) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const shipping = {
      email: form.email,
      phone: form.phone,
      shippingName: form.shippingName,
      shippingLine1: form.shippingLine1,
      shippingLine2: form.shippingLine2,
      shippingCity: form.shippingCity,
      shippingState: form.shippingState,
      shippingPostalCode: form.shippingPostalCode,
      shippingCountry: form.shippingCountry,
      billingName: sameAsShipping ? form.shippingName : form.billingName,
      billingLine1: sameAsShipping ? form.shippingLine1 : form.billingLine1,
      billingLine2: sameAsShipping ? form.shippingLine2 : form.billingLine2,
      billingCity: sameAsShipping ? form.shippingCity : form.billingCity,
      billingState: sameAsShipping ? form.shippingState : form.billingState,
      billingPostalCode: sameAsShipping ? form.shippingPostalCode : form.billingPostalCode,
      billingCountry: sameAsShipping ? form.shippingCountry : form.billingCountry,
    };

    const validateResponse = await fetch("/api/checkout/validate", { method: "POST" });
    const validateData = (await validateResponse.json()) as { error?: string };

    if (!validateResponse.ok) {
      setError(validateData.error || "Checkout validation failed.");
      setSubmitting(false);
      return;
    }

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(shipping),
    });
    const data = (await response.json()) as { error?: string; order?: { orderNumber: string; email: string } };

    if (!response.ok || !data.order) {
      setError(data.error || "Unable to create order.");
      setSubmitting(false);
      return;
    }

    await refreshCart();
    router.push(`/orders/${data.order.orderNumber}?email=${encodeURIComponent(form.email)}`);
  }

  if (loading) {
    return <p className="text-sm text-foreground/72">Preparing checkout...</p>;
  }

  if (!payload || !payload.cart.items.length) {
    return <p className="text-sm text-foreground/72">Your cart is empty.</p>;
  }

  return (
    <form className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]" onSubmit={handleSubmit}>
      <div className="space-y-6">
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-medium text-foreground">Contact</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("email", event.target.value)} placeholder="Email" required value={form.email} />
            <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("phone", event.target.value)} placeholder="Phone" value={form.phone} />
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5">
          <h2 className="text-lg font-medium text-foreground">Shipping Address</h2>
          <div className="mt-4 grid gap-4">
            <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingName", event.target.value)} placeholder="Full name" required value={form.shippingName} />
            <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingLine1", event.target.value)} placeholder="Address line 1" required value={form.shippingLine1} />
            <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingLine2", event.target.value)} placeholder="Address line 2" value={form.shippingLine2} />
            <div className="grid gap-4 md:grid-cols-2">
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingCity", event.target.value)} placeholder="City" required value={form.shippingCity} />
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingState", event.target.value)} placeholder="State" required value={form.shippingState} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingPostalCode", event.target.value)} placeholder="Postal code" required value={form.shippingPostalCode} />
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("shippingCountry", event.target.value)} placeholder="Country" required value={form.shippingCountry} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-medium text-foreground">Billing Address</h2>
            <label className="flex items-center gap-2 text-sm text-foreground/72">
              <input checked={sameAsShipping} onChange={(event) => setSameAsShipping(event.target.checked)} type="checkbox" />
              Same as shipping
            </label>
          </div>

          {!sameAsShipping ? (
            <div className="mt-4 grid gap-4">
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingName", event.target.value)} placeholder="Full name" value={form.billingName} />
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingLine1", event.target.value)} placeholder="Address line 1" value={form.billingLine1} />
              <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingLine2", event.target.value)} placeholder="Address line 2" value={form.billingLine2} />
              <div className="grid gap-4 md:grid-cols-2">
                <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingCity", event.target.value)} placeholder="City" value={form.billingCity} />
                <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingState", event.target.value)} placeholder="State" value={form.billingState} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingPostalCode", event.target.value)} placeholder="Postal code" value={form.billingPostalCode} />
                <input className="h-10 rounded-lg border bg-background px-3 text-sm" onChange={(event) => updateField("billingCountry", event.target.value)} placeholder="Country" value={form.billingCountry} />
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-foreground/72">Billing details will use the shipping address.</p>
          )}
        </section>

        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </div>

      <aside className="h-fit rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-medium text-foreground">Order Summary</h2>
        <div className="mt-5 space-y-3">
          {payload.cart.items.map((item) => (
            <div className="flex items-start justify-between gap-4 text-sm" key={item.id}>
              <div>
                <p className="font-medium text-foreground">{item.product.name}</p>
                <p className="text-foreground/70">
                  {item.variant?.name || "Base product"} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-foreground/72">{formatCurrency(Number(item.variant?.price ?? item.product.basePrice) * item.quantity)}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 space-y-3 border-t pt-4 text-sm text-foreground/72">
          <div className="flex items-center justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(payload.totals.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Discount</span>
            <span>- {formatCurrency(payload.totals.discount ?? 0)}</span>
          </div>
          <div className="flex items-center justify-between text-base font-medium text-foreground">
            <span>Total</span>
            <span>{formatCurrency(payload.totals.total ?? payload.totals.subtotal)}</span>
          </div>
          {payload.coupon ? <p className="text-green-700">Coupon applied: {payload.coupon.code}</p> : null}
        </div>
        <Button className="mt-6 w-full" disabled={submitting} type="submit">
          {submitting ? "Placing Order..." : "Place Order"}
        </Button>
      </aside>
    </form>
  );
}
