import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { Product } from "@/types/product";

type ProductRecord = Prisma.ProductGetPayload<{
  include: {
    brand: true;
    images: true;
    categories: {
      include: {
        category: true;
      };
    };
  };
}>;

const productInclude = {
  brand: true,
  images: {
    orderBy: {
      position: "asc" as const,
    },
  },
  categories: {
    include: {
      category: true,
    },
  },
} satisfies Prisma.ProductInclude;

export function mapProductCard(product: ProductRecord): Product {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: Number(product.basePrice),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    image: product.featuredImage || product.images[0]?.url || "/images/cd281513526e0acd158c43cef4c80fa1d16ba0ec.jpg",
    alt: product.shortDescription || product.name,
    badge: product.isFeatured ? "Featured" : null,
    brand: product.brand?.name || null,
    categories: product.categories.map((entry) => ({
      id: entry.category.id,
      name: entry.category.name,
      slug: entry.category.slug,
    })),
    isFeatured: product.isFeatured,
  };
}

export async function getPublishedProductsByCategory(categorySlug: string, take: number) {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        status: "PUBLISHED",
        categories: {
          some: {
            category: {
              slug: categorySlug,
              isActive: true,
            },
          },
        },
      },
      take,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
      include: productInclude,
    });

    return products.map(mapProductCard);
  } catch {
    return [];
  }
}

export async function getFeaturedProducts(take: number) {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        status: "PUBLISHED",
        isFeatured: true,
      },
      take,
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
      include: productInclude,
    });

    return products.map(mapProductCard);
  } catch {
    return [];
  }
}

export async function getHomeComfortProducts() {
  return getPublishedProductsByCategory("comfort", 4);
}

export async function getHomePartyProducts() {
  return getPublishedProductsByCategory("party", 4);
}

export async function getSalePageProducts() {
  return getPublishedProductsByCategory("sale", 16);
}

export async function getLimitedEditionProducts() {
  return getPublishedProductsByCategory("limited-edition", 8);
}

export async function getCategoryPageProducts(categorySlug: string, take = 24) {
  return getPublishedProductsByCategory(categorySlug, take);
}

export async function getCatalogOptions() {
  try {
    const [categories, brands] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),
      prisma.brand.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),
    ]);

    return { categories, brands };
  } catch {
    return { categories: [], brands: [] };
  }
}
