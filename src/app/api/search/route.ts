import { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { jsonOk } from "@/lib/response";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    return jsonOk({ products: [], categories: [] });
  }

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        status: "PUBLISHED",
        OR: [
          { name: { contains: q } },
          { slug: { contains: q } },
          { shortDescription: { contains: q } },
        ],
      },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        featuredImage: true,
        basePrice: true,
        brand: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.category.findMany({
      where: {
        isActive: true,
        OR: [{ name: { contains: q } }, { slug: { contains: q } }],
      },
      take: 10,
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true,
      },
    }),
  ]);

  return jsonOk({ products, categories });
}
