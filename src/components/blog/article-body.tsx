import { InlineImageGallery } from "@/components/blog/inline-image-gallery";
import type { BlogPost } from "@/types/blog";

export function ArticleBody({ post }: { post: BlogPost }) {
  return (
    <div className="text-lg leading-8 text-foreground/80">
      <p className="text-2xl font-medium leading-9 text-foreground">
        Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style. Your new
        favorite outfit awaits.
      </p>
      <p className="mt-8">
        Let's talk about the trouser. Not the stiff office pant you wore to your first job interview. Not the old-school cigarette trouser
        that needed dry cleaning after every use. The 2026 trouser is something else entirely.
      </p>
      {post.sections.map((section, index) => (
        <section className="mt-10 scroll-mt-28" id={section.id} key={section.id}>
          <h2 className="text-2xl font-bold text-foreground">{section.title}</h2>
          {section.body.map((paragraph) => (
            <p className="mt-6" key={paragraph}>
              {paragraph}
            </p>
          ))}
          {index === 1 ? <InlineImageGallery /> : null}
        </section>
      ))}
    </div>
  );
}
