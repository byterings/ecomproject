import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroBanner({
  eyebrow,
  title,
  image,
  alt,
  href = "/sale",
  className,
  priority,
}: {
  eyebrow: string;
  title: string;
  image: string;
  alt: string;
  href?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden bg-muted", className)}>
      <Image alt={alt} className="object-cover" fill priority={priority} sizes="(min-width: 1180px) 1180px, 100vw" src={image} />
      <div className="absolute inset-0 bg-black/18" />
      <div className="relative flex min-h-[340px] items-center px-6 py-14 sm:min-h-[420px] md:px-20">
        <div className="max-w-sm text-white">
          <p className="text-base font-medium md:text-lg">{eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight md:text-4xl">{title}</h2>
          <Button asChild className="mt-7" size="sm" variant="outline">
            <Link href={href}>Shop Now</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
