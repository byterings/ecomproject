import Image from "next/image";
import Link from "next/link";

import type { BlogPost } from "@/types/blog";

export function ArticleCard({ post }: { post: BlogPost }) {
  return (
    <article>
      <Link className="group block" href={`/blog/${post.slug}`}>
        <div className="relative aspect-[1.42] overflow-hidden bg-muted">
          <Image
            alt={post.alt}
            className="object-cover transition duration-500 group-hover:scale-105"
            fill
            sizes="(min-width: 768px) 390px, 100vw"
            src={post.image}
          />
        </div>
        <h2 className="mt-4 text-base leading-tight">{post.title}</h2>
        <p className="mt-1 text-sm font-bold">Read More</p>
      </Link>
    </article>
  );
}
