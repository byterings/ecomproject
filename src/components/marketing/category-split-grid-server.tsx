import { prisma } from "@/lib/prisma";

import { CategoryTile } from "@/components/marketing/category-tile";

export async function CategorySplitGridServer() {
  let categories: Array<{ id: string; name: string; slug: string; imageUrl: string | null }> = [];

  try {
    categories = await prisma.category.findMany({
      where: {
        slug: {
          in: ["co-ord-set", "dresses", "trouser-skirts", "knitwear"],
        },
        isActive: true,
      },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        imageUrl: true,
      },
    });
  } catch {
    categories = [];
  }

  return (
    <section aria-label="Shop by category" className="mx-auto grid max-w-grid md:grid-cols-2">
      {categories.map((category) => (
        <CategoryTile
          alt={category.name}
          href={`/categories/${category.slug}`}
          image={category.imageUrl}
          key={category.id}
          title={category.name}
        />
      ))}
    </section>
  );
}
