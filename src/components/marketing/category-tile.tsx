import Image from "next/image";

export function CategoryTile({ title, image, alt }: { title: string; image: string; alt: string }) {
  return (
    <a className="group relative isolate min-h-[220px] overflow-hidden bg-muted md:min-h-[280px]" href="/sale">
      <Image alt={alt} className="object-cover transition duration-500 group-hover:scale-105" fill sizes="(min-width: 768px) 50vw, 100vw" src={image} />
      <div className="absolute inset-0 bg-black/20" />
      <span className="relative flex h-full min-h-[220px] items-center justify-center text-xl font-bold text-white md:min-h-[280px]">
        {title}
      </span>
    </a>
  );
}
