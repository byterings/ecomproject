import Image from "next/image";
import { notFound } from "next/navigation";

import { ArticleBody } from "@/components/blog/article-body";
import { ArticleMeta } from "@/components/blog/article-meta";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { Container } from "@/components/layout/container";
import { blogPosts } from "@/data/blog";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug) ?? blogPosts[0];

  if (!post.sections.length && slug !== post.slug) {
    notFound();
  }

  const detailPost = post.sections.length ? post : blogPosts[0];

  return (
    <Container className="pt-12 md:pt-16">
      <article>
        <h1 className="mx-auto max-w-5xl text-center text-3xl font-normal leading-tight text-foreground/75 md:text-[42px] md:leading-tight">
          {detailPost.title}
        </h1>
        <div className="relative mt-16 aspect-[3.6/1] min-h-[230px] overflow-hidden bg-muted">
          <Image alt={detailPost.alt} className="object-cover" fill priority sizes="(min-width: 1200px) 1200px, 100vw" src={detailPost.image} />
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,716px)_300px]">
          <div>
            <ArticleMeta post={detailPost} />
            <div className="mt-10">
              <ArticleBody post={detailPost} />
            </div>
          </div>
          <TableOfContents post={detailPost} />
        </div>
      </article>
    </Container>
  );
}
