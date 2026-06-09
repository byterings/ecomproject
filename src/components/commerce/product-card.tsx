import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/types/product";

export function ProductCard({ product, showCart = false }: { product: Product; showCart?: boolean }) {
  return (
    <article className="group text-center">
      <Link className="block" href={`/products/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <Image
            alt={product.alt}
            className="object-cover transition duration-500 group-hover:scale-105"
            fill
            sizes="(min-width: 1024px) 190px, (min-width: 640px) 33vw, 50vw"
            src={product.image}
          />
          {product.badge ? (
            <span className="absolute right-2 top-2 bg-background px-2 py-1 text-[10px] font-bold uppercase">{product.badge}</span>
          ) : null}
          {showCart ? (
            <span className="absolute inset-x-0 bottom-0 bg-neutral-900 py-2 text-xs font-medium text-white opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
              View product
            </span>
          ) : null}
        </div>
        <h2 className="mt-3 text-[13px] font-medium leading-tight">{product.name}</h2>
        <p className="mt-0.5 text-[11px] text-foreground/75">Rs. {product.price.toLocaleString("en-IN")}</p>
      </Link>
    </article>
  );
}
