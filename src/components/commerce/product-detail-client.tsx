"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { useCartState } from "@/components/commerce/cart-provider";
import { ProductGrid } from "@/components/commerce/product-grid";
import { QuantitySelector } from "@/components/commerce/quantity-selector";
import { ReviewForm } from "@/components/commerce/review-form";
import { ReviewSummary } from "@/components/commerce/review-summary";
import { VariantSelector } from "@/components/commerce/variant-selector";
import { Button } from "@/components/ui/button";
import type { Product } from "@/types/product";

type ReviewRecord = {
  id: string;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
};

type DetailImage = {
  id: string;
  url: string;
  alt: string | null;
};

type DetailVariant = {
  id: string;
  name: string;
  sku: string;
  price: number;
  compareAtPrice: number | null;
  stockQuantity: number;
  trackInventory: boolean;
  allowBackorder: boolean;
  isDefault: boolean;
  optionValues: Array<{
    option: {
      name: string;
    };
    value: string;
  }>;
};

type DetailProduct = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  description: string | null;
  brand: { name: string } | null;
  categories: Array<{ id: string; name: string; slug: string }>;
  basePrice: number;
  compareAtPrice: number | null;
  featuredImage: string | null;
  isFeatured: boolean;
  stockQuantity: number;
  trackInventory: boolean;
  allowBackorder: boolean;
  images: DetailImage[];
  variants: DetailVariant[];
};

function formatCurrency(value: number) {
  return `Rs. ${value.toLocaleString("en-IN")}`;
}

export function ProductDetailClient({
  eligibleReviewOrderId,
  initialReviews,
  isAuthenticated,
  product,
  relatedProducts,
}: {
  eligibleReviewOrderId: string | null;
  initialReviews: ReviewRecord[];
  isAuthenticated: boolean;
  product: DetailProduct;
  relatedProducts: Product[];
}) {
  const gallery = product.images.length
    ? product.images
    : product.featuredImage
      ? [{ id: `${product.id}-featured`, url: product.featuredImage, alt: product.name }]
      : [];
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState(initialReviews);
  const [adding, setAdding] = useState(false);
  const [addMessage, setAddMessage] = useState("");
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistId, setWishlistId] = useState<string | null>(null);
  const [wishlistMessage, setWishlistMessage] = useState("");
  const { refreshCart } = useCartState();

  const variantGroups = useMemo(() => {
    const groups = new Map<string, Set<string>>();

    product.variants.forEach((variant) => {
      variant.optionValues.forEach((optionValue) => {
        if (!groups.has(optionValue.option.name)) {
          groups.set(optionValue.option.name, new Set());
        }

        groups.get(optionValue.option.name)?.add(optionValue.value);
      });
    });

    return Array.from(groups.entries()).map(([name, values]) => ({
      name,
      values: Array.from(values),
    }));
  }, [product.variants]);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initialVariant = product.variants.find((variant) => variant.isDefault) ?? product.variants[0];

    return initialVariant
      ? Object.fromEntries(initialVariant.optionValues.map((entry) => [entry.option.name, entry.value]))
      : {};
  });

  const selectedVariant = useMemo(() => {
    if (!product.variants.length) {
      return null;
    }

    return (
      product.variants.find((variant) =>
        variant.optionValues.every((optionValue) => selectedOptions[optionValue.option.name] === optionValue.value),
      ) ?? null
    );
  }, [product.variants, selectedOptions]);

  useEffect(() => {
    if (!selectedVariant || !gallery.length) {
      return;
    }

    const variantIndex = product.variants.findIndex((variant) => variant.id === selectedVariant.id);
    if (variantIndex >= 0) {
      setSelectedImageIndex(variantIndex % gallery.length);
    }
  }, [gallery.length, product.variants, selectedVariant]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let active = true;

    async function loadWishlist() {
      try {
        const response = await fetch("/api/wishlist", { cache: "no-store" });
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as {
          items?: Array<{ id: string; productId: string; variantId: string | null }>;
        };

        const match = data.items?.find(
          (item) => item.productId === product.id && item.variantId === (selectedVariant?.id ?? null),
        );

        if (active) {
          setWishlistId(match?.id ?? null);
        }
      } catch {}
    }

    void loadWishlist();

    return () => {
      active = false;
    };
  }, [isAuthenticated, product.id, selectedVariant?.id]);

  const price = selectedVariant?.price ?? product.basePrice;
  const compareAtPrice = selectedVariant?.compareAtPrice ?? product.compareAtPrice;
  const onSale = compareAtPrice !== null && compareAtPrice > price;
  const stockQuantity = selectedVariant?.stockQuantity ?? product.stockQuantity;
  const trackInventory = selectedVariant?.trackInventory ?? product.trackInventory;
  const allowBackorder = selectedVariant?.allowBackorder ?? product.allowBackorder;
  const inStock = !trackInventory || allowBackorder || stockQuantity > 0;
  const maxQuantity = !trackInventory || allowBackorder ? null : Math.max(stockQuantity, 1);
  const averageRating = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : 0;

  function handleOptionChange(groupName: string, value: string) {
    setSelectedOptions((current) => ({
      ...current,
      [groupName]: value,
    }));
    setAddMessage("");
    setWishlistMessage("");
  }

  async function handleAddToCart() {
    setAdding(true);
    setAddMessage("");

    try {
      const response = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          variantId: selectedVariant?.id ?? null,
          quantity,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setAddMessage(data.error || "Unable to add item to cart.");
        return;
      }

      await refreshCart();
      setAddMessage("Added to cart.");
    } catch {
      setAddMessage("Unable to add item to cart.");
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlistToggle() {
    setWishlistLoading(true);
    setWishlistMessage("");

    try {
      if (!isAuthenticated) {
        window.location.href = `/login?callbackUrl=/products/${product.slug}`;
        return;
      }

      if (wishlistId) {
        const response = await fetch(`/api/wishlist/${wishlistId}`, { method: "DELETE" });
        const data = (await response.json()) as { error?: string };

        if (!response.ok) {
          setWishlistMessage(data.error || "Unable to update wishlist.");
          return;
        }

        setWishlistId(null);
        setWishlistMessage("Removed from wishlist.");
      } else {
        const response = await fetch("/api/wishlist", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId: product.id,
            variantId: selectedVariant?.id ?? null,
          }),
        });

        const data = (await response.json()) as { error?: string; item?: { id: string } };

        if (!response.ok || !data.item) {
          setWishlistMessage(data.error || "Unable to update wishlist.");
          return;
        }

        setWishlistId(data.item.id);
        setWishlistMessage("Saved to wishlist.");
      }
    } catch {
      setWishlistMessage("Unable to update wishlist.");
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <div className="space-y-4">
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            {gallery[selectedImageIndex] ? (
              <Image alt={gallery[selectedImageIndex].alt || product.name} className="object-cover" fill sizes="(min-width: 1024px) 600px, 100vw" src={gallery[selectedImageIndex].url} />
            ) : null}
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              {onSale ? <span className="rounded-full bg-background px-3 py-1 text-xs font-semibold uppercase">Sale</span> : null}
              {product.isFeatured ? <span className="rounded-full bg-foreground px-3 py-1 text-xs font-semibold uppercase text-background">Featured</span> : null}
            </div>
          </div>
          {gallery.length > 1 ? (
            <div className="grid grid-cols-4 gap-3 md:grid-cols-5">
              {gallery.map((image, index) => (
                <button
                  className={`relative aspect-[4/5] overflow-hidden border ${selectedImageIndex === index ? "border-foreground" : "border-transparent"}`}
                  key={image.id}
                  onClick={() => setSelectedImageIndex(index)}
                  type="button"
                >
                  <Image alt={image.alt || product.name} className="object-cover" fill sizes="120px" src={image.url} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {product.categories.map((category) => (
              <Link href={`/categories/${category.slug}`} key={category.id}>
                {category.name}
              </Link>
            ))}
          </div>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-foreground md:text-5xl">{product.name}</h1>
          {product.brand ? <p className="mt-2 text-sm uppercase tracking-[0.24em] text-foreground/60">{product.brand.name}</p> : null}
          <div className="mt-5 flex items-center gap-3">
            <p className="text-2xl font-medium text-foreground">{formatCurrency(price)}</p>
            {compareAtPrice ? <p className="text-sm text-foreground/50 line-through">{formatCurrency(compareAtPrice)}</p> : null}
          </div>
          <div className="mt-5">
            {inStock ? (
              <p className="text-sm font-medium text-green-700">{trackInventory ? `${stockQuantity} in stock` : "In stock"}</p>
            ) : (
              <p className="text-sm font-medium text-red-600">Out of stock</p>
            )}
          </div>
          <p className="mt-6 text-sm leading-7 text-foreground/72">{product.shortDescription || product.description || "No product description available yet."}</p>

          {variantGroups.length ? (
            <div className="mt-8">
              <VariantSelector groups={variantGroups} onChange={handleOptionChange} selectedValues={selectedOptions} />
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <QuantitySelector disabled={!inStock || adding} max={maxQuantity} onChange={setQuantity} value={quantity} />
            <Button disabled={adding || !inStock || (variantGroups.length > 0 && !selectedVariant)} onClick={handleAddToCart} type="button">
              {adding ? "Adding..." : "Add to cart"}
            </Button>
            <Button disabled={wishlistLoading} onClick={handleWishlistToggle} type="button" variant="ghost">
              <Heart className={`mr-2 size-4 ${wishlistId ? "fill-current" : ""}`} />
              {wishlistLoading ? "Saving..." : wishlistId ? "Saved" : "Wishlist"}
            </Button>
          </div>

          {addMessage ? <p className={`mt-3 text-sm ${addMessage.includes("Added") ? "text-green-700" : "text-red-600"}`}>{addMessage}</p> : null}
          {wishlistMessage ? <p className="mt-2 text-sm text-foreground/72">{wishlistMessage}</p> : null}

          <div className="mt-8 space-y-3 rounded-2xl border bg-card p-5 text-sm text-foreground/72">
            <p>Status: {inStock ? "Available" : "Out of stock"}</p>
            <p>Stock handling: {allowBackorder ? "Backorders allowed" : "Immediate fulfillment only"}</p>
            {selectedVariant ? <p>Variant: {selectedVariant.name}</p> : null}
          </div>

          {product.description ? <div className="mt-10 text-sm leading-7 text-foreground/72">{product.description}</div> : null}
        </div>
      </div>

      <section className="mt-20">
        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ReviewSummary average={averageRating} count={reviews.length} />
          <ReviewForm
            eligibleOrderId={eligibleReviewOrderId}
            isAuthenticated={isAuthenticated}
            onCreated={(review) => setReviews((current) => [review, ...current])}
            productId={product.id}
          />
        </div>

        <div className="mt-6 space-y-4">
          {reviews.length ? (
            reviews.map((review) => (
              <article className="rounded-2xl border bg-card p-5" key={review.id}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-foreground">{review.user.name || "Verified customer"}</p>
                    <div className="mt-1 flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star className={`size-4 ${index < review.rating ? "fill-current" : ""}`} key={index} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-foreground/60">{new Date(review.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                {review.title ? <h3 className="mt-3 text-sm font-medium text-foreground">{review.title}</h3> : null}
                {review.body ? <p className="mt-2 text-sm leading-6 text-foreground/72">{review.body}</p> : null}
              </article>
            ))
          ) : (
            <p className="text-sm text-foreground/72">No approved reviews yet.</p>
          )}
        </div>
      </section>

      <section className="mt-20 pb-12">
        <h2 className="text-2xl font-medium tracking-tight text-foreground">Related Products</h2>
        <ProductGrid className="mt-10" emptyMessage="No related products available." products={relatedProducts} />
      </section>
    </div>
  );
}
