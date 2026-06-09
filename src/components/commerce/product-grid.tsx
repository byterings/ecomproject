import { ProductCard } from "@/components/commerce/product-card";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/product";

export function ProductGrid({
  products,
  showCart,
  className,
}: {
  products: Product[];
  showCart?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto grid max-w-grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-8", className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} showCart={showCart} />
      ))}
    </div>
  );
}
