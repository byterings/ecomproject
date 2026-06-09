import { ArticleGrid } from "@/components/blog/article-grid";
import { FilterToolbar } from "@/components/commerce/filter-toolbar";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { PromoBanner } from "@/components/marketing/promo-banner";
import { RichTextBlurb } from "@/components/marketing/rich-text-blurb";
import { SectionHeading } from "@/components/marketing/section-heading";
import { blogPosts } from "@/data/blog";
import { getLimitedEditionProducts } from "@/lib/storefront";

export default async function LimitedEditionPage() {
  const limitedProducts = await getLimitedEditionProducts();

  return (
    <Container className="pt-12 md:pt-16">
      <SectionHeading
        copy="Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style. Your new favorite outfit awaits."
        title="Shop for Comfort"
      />
      <section className="mt-16">
        <FilterToolbar count={limitedProducts.length} />
        <ProductGrid className="mt-14" products={limitedProducts} />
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
