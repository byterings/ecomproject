import { ArticleGrid } from "@/components/blog/article-grid";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/marketing/section-heading";
import { blogCards } from "@/data/blog";

export default function BlogPage() {
  return (
    <Container className="pt-12 md:pt-16">
      <SectionHeading
        copy="Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style. Your new favorite outfit awaits."
        title="Shop for Comfort"
      />
      <section className="mx-auto mt-24 max-w-blogGrid">
        <ArticleGrid posts={blogCards} />
      </section>
    </Container>
  );
}
