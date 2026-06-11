"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

type WishlistPayload = {
  items: Array<{
    id: string;
    product: {
      name: string;
      slug: string;
      featuredImage: string | null;
      basePrice: number;
    };
    variant: {
      name: string;
    } | null;
  }>;
};

export function WishlistPageView() {
  const [items, setItems] = useState<WishlistPayload["items"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWishlist() {
    setLoading(true);
    const response = await fetch("/api/wishlist", { cache: "no-store" });
    const data = (await response.json()) as WishlistPayload & { error?: string };

    if (!response.ok) {
      setError(data.error || "Unable to load wishlist.");
      setLoading(false);
      return;
    }

    setItems(data.items);
    setLoading(false);
  }

  useEffect(() => {
    void loadWishlist();
  }, []);

  async function removeItem(id: string) {
    const response = await fetch(`/api/wishlist/${id}`, { method: "DELETE" });
    if (response.ok) {
      setItems((current) => current.filter((item) => item.id !== id));
    }
  }

  if (loading) {
    return <p className="text-sm text-foreground/72">Loading wishlist...</p>;
  }

  if (error) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!items.length) {
    return <p className="text-sm text-foreground/72">Your wishlist is empty.</p>;
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <article className="rounded-2xl border bg-card p-5" key={item.id}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <Link className="text-lg font-medium text-foreground" href={`/products/${item.product.slug}`}>
                {item.product.name}
              </Link>
              {item.variant ? <p className="mt-1 text-sm text-foreground/70">{item.variant.name}</p> : null}
              <p className="mt-2 text-sm text-foreground/72">Rs. {Number(item.product.basePrice).toLocaleString("en-IN")}</p>
            </div>
            <Button onClick={() => void removeItem(item.id)} type="button" variant="ghost">
              Remove
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
