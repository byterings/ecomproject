import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { comfortProducts, limitedProducts, partyProducts, saleProducts } from "@/data/products";
import type { Product } from "@/types/product";

type ProductRecord = Prisma.ProductGetPayload<{
  include: {
    images: true;
    categories: {
      include: {
        category: true;
      };
    };
  };
}>;

function mapDbProduct(product: ProductRecord, fallbackCategory: Product["category"]): Product {
  return {
    id: product.id,
    name: product.name,
    price: `Rs. ${Number(product.basePrice).toLocaleString("en-IN")}`,
    image: product.featuredImage || product.images[0]?.url || "/images/cd281513526e0acd158c43cef4c80fa1d16ba0ec.jpg",
    alt: product.shortDescription || product.name,
    category: fallbackCategory,
  };
}

async function fetchPublishedProductsByCategory(categorySlug: string, fallbackCategory: Product["category"], take: number) {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        status: "PUBLISHED",
        categories: {
          some: {
            category: {
              slug: categorySlug,
            },
          },
        },
      },
      take,
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
      include: {
        images: {
          orderBy: {
            position: "asc",
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return products.map((product: ProductRecord) => mapDbProduct(product, fallbackCategory));
  } catch {
    return [];
  }
}

export async function getHomeComfortProducts() {
  const products = await fetchPublishedProductsByCategory("comfort", "comfort", 4);
  return products.length ? products : comfortProducts;
}

export async function getHomePartyProducts() {
  const products = await fetchPublishedProductsByCategory("party", "party", 4);
  return products.length ? products : partyProducts;
}

export async function getSalePageProducts() {
  const products = await fetchPublishedProductsByCategory("sale", "sale", 16);
  return products.length ? products : saleProducts;
}

export async function getLimitedEditionProducts() {
  const products = await fetchPublishedProductsByCategory("limited-edition", "limited", 8);
  return products.length ? products : limitedProducts;
}
