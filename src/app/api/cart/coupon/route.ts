import { auth } from "@/auth";
import { computeCartTotals, computeCouponDiscount, findActiveCart, getCartContext } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

async function resolveActiveCart() {
  const session = await auth();
  const { guestToken } = await getCartContext();
  return findActiveCart(session?.user?.id, guestToken);
}

export async function POST(request: Request) {
  const cart = await resolveActiveCart();
  const body = (await request.json()) as { code?: string };
  const code = body.code?.trim().toUpperCase();

  if (!cart) {
    return jsonError("Cart not found.", 404);
  }

  if (!code) {
    return jsonError("Coupon code is required.");
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code },
  });

  if (!coupon || !coupon.isActive) {
    return jsonError("Coupon not found.", 404);
  }

  const totals = computeCartTotals(cart);
  const now = new Date();

  if ((coupon.startsAt && coupon.startsAt > now) || (coupon.endsAt && coupon.endsAt < now)) {
    return jsonError("Coupon is not currently valid.", 409);
  }

  if (coupon.minimumOrder && totals.subtotal < Number(coupon.minimumOrder)) {
    return jsonError("Cart subtotal does not meet the coupon minimum.", 409);
  }

  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
    return jsonError("Coupon usage limit reached.", 409);
  }

  const updatedCart = await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: code },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
    },
  });

  const nextTotals = computeCartTotals(updatedCart);

  return jsonOk({
    cart: updatedCart,
    totals: {
      ...nextTotals,
      discount: computeCouponDiscount(nextTotals.subtotal, coupon),
      total: nextTotals.subtotal - computeCouponDiscount(nextTotals.subtotal, coupon),
    },
    coupon,
  });
}

export async function DELETE() {
  const cart = await resolveActiveCart();

  if (!cart) {
    return jsonError("Cart not found.", 404);
  }

  const updatedCart = await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: null },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
    },
  });

  const totals = computeCartTotals(updatedCart);

  return jsonOk({
    cart: updatedCart,
    totals: {
      ...totals,
      discount: 0,
      total: totals.subtotal,
    },
    coupon: null,
  });
}
