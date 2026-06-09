import { ArticleGrid } from "@/components/blog/article-grid";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Container } from "@/components/layout/container";
import { CategorySplitGrid } from "@/components/marketing/category-split-grid";
import { HeroBanner } from "@/components/marketing/hero-banner";
import { PromoBanner } from "@/components/marketing/promo-banner";
import { RichTextBlurb } from "@/components/marketing/rich-text-blurb";
import { SectionHeading } from "@/components/marketing/section-heading";
import { blogPosts } from "@/data/blog";
import { comfortProducts, partyProducts } from "@/data/products";

export default function HomePage() {
  return (
    <div className="pt-2">
      <Container>
        <HeroBanner
          alt="Model in embroidered white cotton top against blue mountain backdrop"
          eyebrow="Winter Sale"
          image="/images/de8c61e8d3e0d704736bf3931368a6283f815437.jpg"
          priority
          title="Shop 40% off"
        />

        <section className="py-14 md:py-20">
          <SectionHeading className="mb-10" title="Shop for Comfort" />
          <ProductGrid products={comfortProducts} showCart />
        </section>

        <HeroBanner
          alt="Close-up of white embroidered cotton top"
          className="min-h-[300px]"
          eyebrow="Winter Sale"
          image="/images/de8c61e8d3e0d704736bf3931368a6283f815437.jpg"
          title="Shop 40% off"
        />

        <section className="py-14 md:py-20">
          <SectionHeading className="mb-10" title="Shop for Party" />
          <ProductGrid products={partyProducts} />
        </section>

        <PromoBanner />

        <RichTextBlurb className="py-14 md:py-20" quote />

        <CategorySplitGrid />

        <RichTextBlurb className="py-14 md:py-20" />

        <section className="mx-auto max-w-[760px]">
          <ArticleGrid posts={blogPosts.slice(1, 3)} />
        </section>
      </Container>
    </div>
  );
}
