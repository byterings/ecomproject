import { ArticleCard } from "@/components/blog/article-card";
import type { BlogPost } from "@/types/blog";

export function ArticleGrid({ posts }: { posts: BlogPost[] }) {
  return (
    <div className="mx-auto grid max-w-blogGrid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <ArticleCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
