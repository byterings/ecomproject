import Image from "next/image";
import Link from "next/link";

export function CategoryTile({ title, image, alt, href }: { title: string; image?: string | null; alt: string; href: string }) {
  return (
    <Link className="group relative isolate min-h-[200px] overflow-hidden bg-muted md:min-h-[255px]" href={href}>
      {image ? <Image alt={alt} className="object-cover transition duration-500 group-hover:scale-105" fill sizes="(min-width: 768px) 50vw, 100vw" src={image} /> : null}
      <div className="absolute inset-0 bg-black/20" />
      <span className="relative flex h-full min-h-[200px] items-center justify-center text-lg font-semibold text-white md:min-h-[255px]">
        {title}
      </span>
    </Link>
  );
}
