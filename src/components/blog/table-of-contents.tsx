import { Facebook, Instagram, Linkedin, Link as LinkIcon, X } from "lucide-react";

import type { BlogPost } from "@/types/blog";

export function TableOfContents({ post }: { post: BlogPost }) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <h2 className="text-xl font-bold uppercase">Table of Contents</h2>
      <div className="mt-5 border-t border-border pt-7">
        <nav aria-label="Article table of contents" className="grid gap-4 text-base">
          {post.sections.map((section) => (
            <a className="text-foreground/75 transition hover:text-foreground" href={`#${section.id}`} key={section.id}>
              {section.title}
            </a>
          ))}
        </nav>
      </div>
      <div className="mt-10 border-t border-border pt-7">
        <div className="flex gap-4 text-muted-foreground">
          {[Linkedin, Instagram, Facebook, X, LinkIcon].map((Icon, index) => (
            <a aria-label={`Share article ${index + 1}`} className="transition hover:text-foreground" href="#" key={index}>
              <Icon className="size-5" />
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
