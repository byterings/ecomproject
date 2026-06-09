import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CatalogToolbar } from "@/components/commerce/catalog-toolbar";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { listProducts } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { getCatalogOptions, mapProductCard } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const resolved = await searchParams;
  const brand = typeof resolved.brand === "string" ? resolved.brand : undefined;
  const sort = typeof resolved.sort === "string" ? resolved.sort : "newest";
  const q = typeof resolved.q === "string" ? resolved.q : undefined;

  const [category, { items, pagination }, { categories, brands }] = await Promise.all([
    prisma.category.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        isActive: true,
      },
    }),
    listProducts({ category: slug, brand, sort, q, limit: 24 }),
    getCatalogOptions(),
  ]);

  if (!category || !category.isActive) {
    notFound();
  }

  return (
    <Container className="pt-12 md:pt-16">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Category</p>
          <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground md:text-5xl">{category.name}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/72">
            {category.description || "Browse database-backed products assigned to this category."}
          </p>
          <div className="mt-6">
            <Link className="text-sm font-medium underline underline-offset-4" href="/sale">
              Back to Shop
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {category.imageUrl ? <Image alt={category.name} className="object-cover" fill sizes="(min-width: 1024px) 420px, 100vw" src={category.imageUrl} /> : null}
        </div>
      </div>

      <section className="mt-16">
        <CatalogToolbar
          brands={brands.map((item) => ({ label: item.name, value: item.slug }))}
          categories={categories.map((item) => ({ label: item.name, value: item.slug }))}
          count={pagination.total}
          query={q}
          selectedBrand={brand}
          selectedCategory={slug}
          selectedSort={sort}
        />
        <ProductGrid className="mt-14" emptyMessage="No products found in this category." products={items.map(mapProductCard)} />
      </section>
    </Container>
  );
}
