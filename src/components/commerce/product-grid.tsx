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
    <div className={cn("grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-7", className)}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} showCart={showCart} />
      ))}
    </div>
  );
}
