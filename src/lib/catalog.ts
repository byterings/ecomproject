import { prisma } from "@/lib/prisma";

type ProductQuery = {
  q?: string;
  category?: string | null;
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

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      include: {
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
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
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
}
