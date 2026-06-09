import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { mapProductCard } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive || product.status !== "PUBLISHED") {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.id,
    product.categories.map((entry) => entry.categoryId),
    4,
  );

  const gallery = product.images.length
    ? product.images
    : product.featuredImage
      ? [{ id: `${product.id}-featured`, url: product.featuredImage, alt: product.name, position: 0, productId: product.id }]
      : [];

  return (
    <Container className="pt-12 md:pt-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)]">
        <div className="grid gap-4 md:grid-cols-2">
          {gallery.length ? (
            gallery.map((image, index) => (
              <div className={`relative overflow-hidden bg-muted ${index === 0 ? "md:col-span-2" : ""}`} key={image.id}>
                <div className={index === 0 ? "aspect-[4/5]" : "aspect-[3/4]"}>
                  <Image alt={image.alt || product.name} className="object-cover" fill sizes="(min-width: 1024px) 520px, 100vw" src={image.url} />
                </div>
              </div>
            ))
          ) : (
            <div className="aspect-[4/5] bg-muted" />
          )}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {product.categories.map((entry) => (
              <Link href={`/categories/${entry.category.slug}`} key={entry.category.id}>
                {entry.category.name}
              </Link>
            ))}
          </div>
          <h1 className="mt-4 text-3xl font-medium tracking-tight text-foreground md:text-5xl">{product.name}</h1>
          {product.brand ? <p className="mt-2 text-sm uppercase tracking-[0.24em] text-foreground/60">{product.brand.name}</p> : null}
          <div className="mt-5 flex items-center gap-3">
            <p className="text-2xl font-medium text-foreground">Rs. {Number(product.basePrice).toLocaleString("en-IN")}</p>
            {product.compareAtPrice ? (
              <p className="text-sm text-foreground/50 line-through">Rs. {Number(product.compareAtPrice).toLocaleString("en-IN")}</p>
            ) : null}
          </div>
          <p className="mt-6 text-sm leading-7 text-foreground/72">{product.shortDescription || product.description || "No product description available yet."}</p>

          <div className="mt-8 space-y-3 rounded-2xl border bg-card p-5 text-sm text-foreground/72">
            <p>Status: {product.status}</p>
            <p>Inventory: {product.trackInventory ? `${product.stockQuantity} in stock` : "Inventory not tracked"}</p>
            <p>{product.allowBackorder ? "Backorders allowed" : "Backorders disabled"}</p>
          </div>

          <div className="mt-8">
            <button className="inline-flex h-11 items-center justify-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground">
              Add to cart
            </button>
          </div>

          {product.description ? <div className="mt-10 text-sm leading-7 text-foreground/72">{product.description}</div> : null}
        </div>
      </div>

      <section className="mt-20">
        <h2 className="text-2xl font-medium tracking-tight text-foreground">Reviews</h2>
        <div className="mt-6 space-y-4">
          {product.reviews.length ? (
            product.reviews.map((review) => (
              <article className="rounded-2xl border bg-card p-5" key={review.id}>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-foreground">{review.user.name || "Verified customer"}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{review.rating}/5</p>
                  </div>
                  <p className="text-xs text-foreground/60">{review.createdAt.toLocaleDateString("en-IN")}</p>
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
        <ProductGrid className="mt-10" emptyMessage="No related products available." products={relatedProducts.map(mapProductCard)} />
      </section>
    </Container>
  );
}
