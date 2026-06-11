import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { ProductDetailClient } from "@/components/commerce/product-detail-client";
import { Container } from "@/components/layout/container";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { mapProductCard } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive || product.status !== "PUBLISHED") {
    notFound();
  }

  const [relatedProducts, eligibleOrder] = await Promise.all([
    getRelatedProducts(
      product.id,
      product.categories.map((entry) => entry.categoryId),
      4,
    ),
    session?.user?.id
      ? prisma.order.findFirst({
          where: {
            userId: session.user.id,
            items: {
              some: {
                productId: product.id,
              },
            },
          },
          select: {
            id: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        })
      : Promise.resolve(null),
  ]);

  const serializedProduct = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    shortDescription: product.shortDescription,
    description: product.description,
    brand: product.brand ? { name: product.brand.name } : null,
    categories: product.categories.map((entry) => ({
      id: entry.category.id,
      name: entry.category.name,
      slug: entry.category.slug,
    })),
    basePrice: Number(product.basePrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    featuredImage: product.featuredImage,
    isFeatured: product.isFeatured,
    stockQuantity: product.stockQuantity,
    trackInventory: product.trackInventory,
    allowBackorder: product.allowBackorder,
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      price: Number(variant.price),
      compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : null,
      stockQuantity: variant.stockQuantity,
      trackInventory: variant.trackInventory,
      allowBackorder: variant.allowBackorder,
      isDefault: variant.isDefault,
      optionValues: variant.optionValues.map((optionValue) => ({
        option: {
          name: optionValue.option.name,
        },
        value: optionValue.value,
      })),
    })),
  };

  const serializedReviews = product.reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    createdAt: review.createdAt.toISOString(),
    user: {
      id: review.user.id,
      name: review.user.name,
      image: review.user.image,
    },
  }));

  return (
    <Container className="pt-12 md:pt-16">
      <ProductDetailClient
        eligibleReviewOrderId={eligibleOrder?.id ?? null}
        initialReviews={serializedReviews}
        isAuthenticated={Boolean(session?.user?.id)}
        product={serializedProduct}
        relatedProducts={relatedProducts.map(mapProductCard)}
      />
    </Container>
  );
}
