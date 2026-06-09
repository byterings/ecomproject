import type { BlogPost } from "@/types/blog";

export function ArticleMeta({ post }: { post: BlogPost }) {
  const items = [
    ["Author", post.author],
    ["Date", post.date],
    ["Time", post.readTime],
  ];

  return (
    <dl className="grid grid-cols-3 gap-5 border-b border-border pb-4 text-sm">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="mt-1 font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
