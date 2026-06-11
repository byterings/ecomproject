import { auth } from "@/auth";
import { computeCartTotals, findActiveCart, getCartContext } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function POST() {
  const session = await auth();
  const { guestToken } = await getCartContext();
  const cart = await findActiveCart(session?.user?.id, guestToken);

  if (!cart || cart.items.length === 0) {
    return jsonError("Cart is empty.", 409);
  }

  for (const item of cart.items) {
    if (!item.variantId && item.product.trackInventory && !item.product.allowBackorder && item.product.stockQuantity < item.quantity) {
      return jsonError(`Insufficient stock for ${item.product.name}.`, 409);
    }

    if (item.variant?.trackInventory && !item.variant.allowBackorder && item.variant.stockQuantity < item.quantity) {
      return jsonError(`Insufficient stock for ${item.product.name}.`, 409);
    }
  }

  let coupon = null;
  if (cart.couponCode) {
    coupon = await prisma.coupon.findUnique({
      where: { code: cart.couponCode },
    });
  }

  return jsonOk({
    cart,
    coupon,
    totals: computeCartTotals(cart),
    valid: true,
  });
}
