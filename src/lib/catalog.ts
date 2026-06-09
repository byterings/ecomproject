import { prisma } from "@/lib/prisma";

type ProductQuery = {
  q?: string;
  category?: string | null;
  brand?: string | null;
  minPrice?: number;
  maxPrice?: number;
  size?: string[];
  color?: string[];
  sort?: string | null;
  page?: number;
  limit?: number;
};

export async function listProducts(query: ProductQuery) {
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;

  const where = {
    isActive: true,
    status: "PUBLISHED" as const,
    ...(query.q
      ? {
          OR: [
            { name: { contains: query.q } },
            { slug: { contains: query.q } },
            { shortDescription: { contains: query.q } },
          ],
        }
      : {}),
    ...(query.category
      ? {
          categories: {
            some: {
              category: {
                slug: query.category,
              },
            },
          },
        }
      : {}),
    ...(query.brand
      ? {
          brand: {
            slug: query.brand,
          },
        }
      : {}),
    ...((query.minPrice ?? query.maxPrice) !== undefined
      ? {
          OR: [
            {
              basePrice: {
                ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
              },
            },
            {
              variants: {
                some: {
                  price: {
                    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
                    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
                  },
                },
              },
            },
          ],
        }
      : {}),
    ...((query.size?.length || query.color?.length)
      ? {
          variants: {
            some: {
              isActive: true,
              AND: [
                ...(query.size?.length
                  ? [
                      {
                        optionValues: {
                          some: {
                            option: { name: "Size" },
                            value: { in: query.size },
                          },
                        },
                      },
                    ]
                  : []),
                ...(query.color?.length
                  ? [
                      {
                        optionValues: {
                          some: {
                            option: { name: "Color" },
                            value: { in: query.color },
                          },
                        },
                      },
                    ]
                  : []),
              ],
            },
          },
        }
      : {}),
  };

  const orderBy =
    query.sort === "price_asc"
      ? { basePrice: "asc" as const }
      : query.sort === "price_desc"
        ? { basePrice: "desc" as const }
        : query.sort === "newest"
          ? { createdAt: "desc" as const }
          : { updatedAt: "desc" as const };

  try {
    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          brand: true,
          categories: {
            include: {
              category: true,
            },
          },
          variants: {
            where: { isActive: true },
            include: {
              optionValues: {
                include: {
                  option: true,
                },
              },
            },
          },
          images: {
            orderBy: {
              position: "asc",
            },
          },
          reviews: {
            where: {
              status: "APPROVED",
            },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch {
    return {
      items: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 1,
      },
    };
  }
}

export async function getProductBySlug(slug: string) {
  try {
    return await prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        categories: {
          include: {
            category: true,
          },
        },
        images: {
          orderBy: {
            position: "asc",
          },
        },
        variants: {
          where: { isActive: true },
          include: {
            optionValues: {
              include: {
                option: true,
              },
            },
          },
        },
        reviews: {
          where: {
            status: "APPROVED",
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function getRelatedProducts(productId: string, categoryIds: string[], take = 4) {
  try {
    return await prisma.product.findMany({
      where: {
        id: { not: productId },
        isActive: true,
        status: "PUBLISHED",
        categories: {
          some: {
            categoryId: {
              in: categoryIds,
            },
          },
        },
      },
      take,
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
      include: {
        brand: true,
        categories: {
          include: {
            category: true,
          },
        },
        images: {
          orderBy: {
            position: "asc",
          },
        },
      },
    });
  } catch {
    return [];
  }
}
