import { auth } from "@/auth";
import { computeCartTotals, computeCouponDiscount, findActiveCart, getCartContext, getOrCreateCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonOk } from "@/lib/response";

export async function GET() {
  const session = await auth();
  const { guestToken } = await getCartContext();
  const existingCart = await findActiveCart(session?.user?.id, guestToken);

  if (!existingCart) {
    const { cart, createdGuestToken } = await getOrCreateCart(session?.user?.id, guestToken);
    const response = jsonOk({ cart, totals: { ...computeCartTotals(cart), discount: 0, total: 0 }, coupon: null });

    if (createdGuestToken) {
      response.cookies.set("guest_cart_token", createdGuestToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }

    return response;
  }

  const coupon = existingCart.couponCode
    ? await prisma.coupon.findUnique({
        where: { code: existingCart.couponCode },
      })
    : null;
  const totals = computeCartTotals(existingCart);
  const discount = computeCouponDiscount(totals.subtotal, coupon);

  return jsonOk({
    cart: existingCart,
    totals: {
      ...totals,
      discount,
      total: totals.subtotal - discount,
    },
    coupon,
  });
}
