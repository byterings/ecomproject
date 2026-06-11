import { WishlistPageView } from "@/components/commerce/wishlist-page-view";
import { Container } from "@/components/layout/container";

export const dynamic = "force-dynamic";

export default function WishlistPage() {
  return (
    <Container className="pt-12 md:pt-16">
      <h1 className="text-3xl font-medium tracking-tight text-foreground md:text-5xl">Wishlist</h1>
      <div className="mt-10">
        <WishlistPageView />
      </div>
    </Container>
  );
}
