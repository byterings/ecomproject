import { ArticleGrid } from "@/components/blog/article-grid";
import { CatalogToolbar } from "@/components/commerce/catalog-toolbar";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { PromoBanner } from "@/components/marketing/promo-banner";
import { RichTextBlurb } from "@/components/marketing/rich-text-blurb";
import { SectionHeading } from "@/components/marketing/section-heading";
import { listProducts } from "@/lib/catalog";
import { blogPosts } from "@/data/blog";
import { getCatalogOptions, mapProductCard } from "@/lib/storefront";

export const dynamic = "force-dynamic";

export default async function LimitedEditionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const category = typeof resolved.category === "string" ? resolved.category : "limited-edition";
  const brand = typeof resolved.brand === "string" ? resolved.brand : undefined;
  const sort = typeof resolved.sort === "string" ? resolved.sort : "newest";
  const q = typeof resolved.q === "string" ? resolved.q : undefined;

  const [{ items, pagination }, { categories, brands }] = await Promise.all([
    listProducts({ category, brand, sort, q, limit: 16 }),
    getCatalogOptions(),
  ]);

  return (
    <Container className="pt-12 md:pt-16">
      <SectionHeading
        copy="Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style. Your new favorite outfit awaits."
        title="Shop for Comfort"
      />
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
        <ProductGrid className="mt-14" emptyMessage="No limited-edition products found." products={items.map(mapProductCard)} />
      </section>
      <div className="my-16 border-t border-border" />
      <PromoBanner />
      <RichTextBlurb className="py-16" />
      <section className="mx-auto max-w-[744px]">
        <ArticleGrid posts={blogPosts.slice(1, 3)} />
      </section>
    </Container>
  );
}
