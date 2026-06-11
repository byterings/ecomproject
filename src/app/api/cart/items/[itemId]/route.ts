import { auth } from "@/auth";
import { computeCartTotals, computeCouponDiscount, findActiveCart, getCartContext } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

async function resolveCart() {
  const session = await auth();
  const { guestToken } = await getCartContext();
  return findActiveCart(session?.user?.id, guestToken);
}

export async function PATCH(request: Request, context: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await context.params;
  const body = (await request.json()) as { quantity?: number };

  if (!body.quantity || body.quantity < 1) {
    return jsonError("Quantity must be at least 1.");
  }

  const cart = await resolveCart();

  if (!cart) {
    return jsonError("Cart not found.", 404);
  }

  const item = cart.items.find((entry: (typeof cart.items)[number]) => entry.id === itemId);

  if (!item) {
    return jsonError("Cart item not found.", 404);
  }

  if (!item.variantId && item.product.trackInventory && !item.product.allowBackorder && item.product.stockQuantity < body.quantity) {
    return jsonError("Insufficient stock for the requested product.", 409);
  }

  if (item.variant?.trackInventory && !item.variant.allowBackorder && item.variant.stockQuantity < body.quantity) {
    return jsonError("Insufficient stock for the requested variant.", 409);
  }

  await prisma.cartItem.update({
    where: { id: itemId },
    data: { quantity: body.quantity },
  });

  const updatedCart = await prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: true,
          variant: {
            include: {
              optionValues: {
                include: {
                  option: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const coupon = updatedCart.couponCode
    ? await prisma.coupon.findUnique({
        where: { code: updatedCart.couponCode },
      })
    : null;
  const totals = computeCartTotals(updatedCart);
  const discount = computeCouponDiscount(totals.subtotal, coupon);

  return jsonOk({
    cart: updatedCart,
    totals: {
      ...totals,
      discount,
      total: totals.subtotal - discount,
    },
    coupon,
  });
}

export async function DELETE(_: Request, context: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await context.params;
  const cart = await resolveCart();

  if (!cart) {
    return jsonError("Cart not found.", 404);
  }

  const item = cart.items.find((entry: (typeof cart.items)[number]) => entry.id === itemId);

  if (!item) {
    return jsonError("Cart item not found.", 404);
  }

  await prisma.cartItem.delete({
    where: { id: itemId },
  });

  const updatedCart = await prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: {
      items: {
        include: {
          product: true,
          variant: {
            include: {
              optionValues: {
                include: {
                  option: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const coupon = updatedCart.couponCode
    ? await prisma.coupon.findUnique({
        where: { code: updatedCart.couponCode },
      })
    : null;
  const totals = computeCartTotals(updatedCart);
  const discount = computeCouponDiscount(totals.subtotal, coupon);

  return jsonOk({
    cart: updatedCart,
    totals: {
      ...totals,
      discount,
      total: totals.subtotal - discount,
    },
    coupon,
  });
}
