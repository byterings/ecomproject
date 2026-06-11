import { CheckoutForm } from "@/components/commerce/checkout-form";
import { Container } from "@/components/layout/container";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <Container className="pt-12 md:pt-16">
      <h1 className="text-3xl font-medium tracking-tight text-foreground md:text-5xl">Checkout</h1>
      <div className="mt-10">
        <CheckoutForm />
      </div>
    </Container>
  );
}
