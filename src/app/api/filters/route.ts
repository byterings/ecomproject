import { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { jsonOk } from "@/lib/response";

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get("category");

  const where = {
    isActive: true,
    status: "PUBLISHED" as const,
    ...(category
      ? {
          categories: {
            some: {
              category: { slug: category },
            },
          },
        }
      : {}),
  };

  const [categories, brands, options, priceBounds] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.variantOption.findMany({
      orderBy: { position: "asc" },
      include: {
        values: {
          where: {
            variant: {
              product: where,
            },
          },
          select: { value: true },
        },
      },
    }),
    prisma.product.aggregate({
      where,
      _min: { basePrice: true },
      _max: { basePrice: true },
    }),
  ]);

  return jsonOk({
    categories,
    brands,
    price: {
      min: priceBounds._min.basePrice,
      max: priceBounds._max.basePrice,
    },
    options: options.map((option: (typeof options)[number]) => ({
      id: option.id,
      name: option.name,
      values: [...new Set(option.values.map((value: (typeof option.values)[number]) => value.value))],
    })),
  });
}
