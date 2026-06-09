import Image from "next/image";

const images = [
  {
    src: "/images/29a88ce6942412ece3682547a135b27910631cce.jpg",
    alt: "White top with black trousers",
  },
  {
    src: "/images/9ae02725f6a32505e931157641e0aad29e276c8c.jpg",
    alt: "White vest with wide black trousers",
  },
  {
    src: "/images/61d8659c8614611e5a2c724182c16f2405d1ec42.jpg",
    alt: "Back detail of blue shirt with tie",
  },
];

export function InlineImageGallery() {
  return (
    <div className="my-16 border-b border-border pb-6">
      <div className="grid grid-cols-3 gap-3">
        {images.map((image) => (
          <div className="relative aspect-[3/4] bg-muted" key={image.src}>
            <Image alt={image.alt} className="object-cover" fill sizes="(min-width: 768px) 220px, 33vw" src={image.src} />
          </div>
        ))}
      </div>
      <div className="mx-auto mt-5 h-0.5 w-28 bg-foreground/40" />
    </div>
  );
}
