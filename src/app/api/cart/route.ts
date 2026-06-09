import { auth } from "@/auth";
import { computeCartTotals, findActiveCart, getCartContext, getOrCreateCart } from "@/lib/cart";
import { jsonOk } from "@/lib/response";

export async function GET() {
  const session = await auth();
  const { guestToken } = await getCartContext();
  const existingCart = await findActiveCart(session?.user?.id, guestToken);

  if (!existingCart) {
    const { cart } = await getOrCreateCart(session?.user?.id, guestToken);
    return jsonOk({ cart, totals: computeCartTotals(cart) });
  }

  return jsonOk({ cart: existingCart, totals: computeCartTotals(existingCart) });
}
