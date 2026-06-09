import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function PromoBanner() {
  return (
    <section className="relative isolate overflow-hidden bg-muted">
      <Image
        alt="Neutral linen collection close-up"
        className="object-cover"
        fill
        sizes="(min-width: 1180px) 1180px, 100vw"
        src="/images/e8b9022bd29c991ff2cedafee53772f654258d14.jpg"
      />
      <div className="absolute inset-0 bg-black/18" />
      <div className="relative flex min-h-[280px] items-center justify-center px-5 py-16 text-center text-white md:min-h-[400px]">
        <div>
          <p className="text-xl">Collection</p>
          <h2 className="mt-2 text-4xl font-bold md:text-5xl">Pure Essence</h2>
          <Button asChild className="mt-7" variant="outline">
            <Link href="/limited-edition">Shop Now</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
