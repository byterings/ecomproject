"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useCartState } from "@/components/commerce/cart-provider";
import { QuantitySelector } from "@/components/commerce/quantity-selector";
import { Button } from "@/components/ui/button";

type CartPayload = {
  cart: {
    id: string;
    couponCode: string | null;
    items: Array<{
      id: string;
      quantity: number;
      productId: string;
      variantId: string | null;
      product: {
        name: string;
        slug: string;
        featuredImage: string | null;
        basePrice: number;
      };
      variant: {
        id: string;
        name: string;
        price: number;
        optionValues?: Array<{
          option: { name: string };
          value: string;
        }>;
      } | null;
    }>;
  };
  coupon: { code: string } | null;
  totals: {
    subtotal: number;
    discount: number;
    total: number;
    itemCount: number;
  };
};

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export function CartPageView() {
  const [payload, setPayload] = useState<CartPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const { refreshCart } = useCartState();

  async function loadCart() {
    setLoading(true);

    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      const data = (await response.json()) as CartPayload;
      setPayload(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCart();
  }, []);

  async function updateQuantity(itemId: string, quantity: number) {
    setMessage("");
    const response = await fetch(`/api/cart/items/${itemId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ quantity }),
    });
    const data = (await response.json()) as CartPayload & { error?: string };

    if (!response.ok) {
      setMessage(data.error || "Unable to update cart.");
      return;
    }

    setPayload(data);
    await refreshCart();
  }

  async function removeItem(itemId: string) {
    setMessage("");
    const response = await fetch(`/api/cart/items/${itemId}`, {
      method: "DELETE",
    });
    const data = (await response.json()) as CartPayload & { error?: string };

    if (!response.ok) {
      setMessage(data.error || "Unable to remove item.");
      return;
    }

    setPayload(data);
    await refreshCart();
  }

  async function applyCoupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCouponLoading(true);
    setMessage("");

    const response = await fetch("/api/cart/coupon", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code: couponCode }),
    });
    const data = (await response.json()) as CartPayload & { error?: string };

    if (!response.ok) {
      setMessage(data.error || "Unable to apply coupon.");
      setCouponLoading(false);
      return;
    }

    setPayload(data);
    setCouponLoading(false);
  }

  async function removeCoupon() {
    const response = await fetch("/api/cart/coupon", { method: "DELETE" });
    const data = (await response.json()) as CartPayload;
    setPayload(data);
  }

  if (loading) {
    return <p className="text-sm text-foreground/72">Loading cart...</p>;
  }

  if (!payload || payload.cart.items.length === 0) {
    return (
      <div className="rounded-2xl border bg-card px-6 py-16 text-center">
        <h1 className="text-2xl font-medium text-foreground">Your cart is empty</h1>
        <p className="mt-3 text-sm text-foreground/72">Add a few Eco Era pieces to continue to checkout.</p>
        <Button asChild className="mt-6">
          <Link href="/sale">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_360px]">
      <div className="space-y-4">
        {payload.cart.items.map((item) => (
          <article className="rounded-2xl border bg-card p-5" key={item.id}>
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <Link className="text-lg font-medium text-foreground" href={`/products/${item.product.slug}`}>
                  {item.product.name}
                </Link>
                {item.variant ? <p className="mt-1 text-sm text-foreground/70">{item.variant.name}</p> : null}
                {item.variant?.optionValues?.length ? (
                  <p className="mt-1 text-xs text-foreground/60">
                    {item.variant.optionValues.map((entry) => `${entry.option.name}: ${entry.value}`).join(" · ")}
                  </p>
                ) : null}
                <p className="mt-3 text-sm font-medium text-foreground">{formatCurrency(Number(item.variant?.price ?? item.product.basePrice))}</p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <QuantitySelector onChange={(value) => void updateQuantity(item.id, value)} value={item.quantity} />
                <Button onClick={() => void removeItem(item.id)} type="button" variant="ghost">
                  Remove
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <aside className="h-fit rounded-2xl border bg-card p-5">
        <h2 className="text-lg font-medium text-foreground">Order Summary</h2>
        <div className="mt-5 space-y-3 text-sm text-foreground/72">
          <div className="flex items-center justify-between">
            <span>Items</span>
            <span>{payload.totals.itemCount}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(payload.totals.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Discount</span>
            <span>- {formatCurrency(payload.totals.discount)}</span>
          </div>
          <div className="flex items-center justify-between border-t pt-3 text-base font-medium text-foreground">
            <span>Total</span>
            <span>{formatCurrency(payload.totals.total)}</span>
          </div>
        </div>

        <form className="mt-6 space-y-3" onSubmit={applyCoupon}>
          <input
            className="h-10 w-full rounded-lg border bg-background px-3 text-sm"
            onChange={(event) => setCouponCode(event.target.value)}
            placeholder="Coupon code"
            value={couponCode}
          />
          <div className="flex gap-2">
            <Button disabled={couponLoading || !couponCode.trim()} type="submit">
              {couponLoading ? "Applying..." : "Apply"}
            </Button>
            {payload.coupon ? (
              <Button onClick={() => void removeCoupon()} type="button" variant="ghost">
                Remove Coupon
              </Button>
            ) : null}
          </div>
        </form>

        {payload.coupon ? <p className="mt-3 text-sm text-green-700">Applied coupon: {payload.coupon.code}</p> : null}
        {message ? <p className="mt-3 text-sm text-red-600">{message}</p> : null}

        <Button asChild className="mt-6 w-full">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      </aside>
    </div>
  );
}
