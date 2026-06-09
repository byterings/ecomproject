import { CatalogToolbar } from "@/components/commerce/catalog-toolbar";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { listProducts } from "@/lib/catalog";
import { getCatalogOptions, mapProductCard } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const q = typeof resolved.q === "string" ? resolved.q : undefined;
  const category = typeof resolved.category === "string" ? resolved.category : undefined;
  const brand = typeof resolved.brand === "string" ? resolved.brand : undefined;
  const sort = typeof resolved.sort === "string" ? resolved.sort : "newest";

  const [{ items, pagination }, { categories, brands }] = await Promise.all([
    listProducts({ q, category, brand, sort, limit: 24 }),
    getCatalogOptions(),
  ]);

  return (
    <Container className="pt-12 md:pt-16">
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Search</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground md:text-5xl">
          {q ? `Results for "${q}"` : "Search Products"}
        </h1>
      </div>

      <section className="mt-16">
        <CatalogToolbar
          brands={brands.map((item) => ({ label: item.name, value: item.slug }))}
          categories={categories.map((item) => ({ label: item.name, value: item.slug }))}
          count={pagination.total}
          query={q}
          selectedBrand={brand}
          selectedCategory={category}
          selectedSort={sort}
        />
        <ProductGrid className="mt-14" emptyMessage="No products matched this search." products={items.map(mapProductCard)} />
      </section>
    </Container>
  );
}
