import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { computeCartTotals, computeCouponDiscount, getCartContext, getOrCreateCart } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function POST(request: Request) {
  const session = await auth();
  const { guestToken } = await getCartContext();
  const body = (await request.json()) as {
    productId?: string;
    variantId?: string | null;
    quantity?: number;
  };

  if (!body.productId || !body.quantity || body.quantity < 1) {
    return jsonError("Valid productId and quantity are required.");
  }

  const product = await prisma.product.findUnique({
    where: { id: body.productId },
    include: {
      variants: body.variantId ? { where: { id: body.variantId } } : false,
    },
  });

  if (!product || !product.isActive || product.status !== "PUBLISHED") {
    return jsonError("Product not found.", 404);
  }

  const variant = body.variantId ? product.variants[0] : null;

  if (body.variantId && !variant) {
    return jsonError("Variant not found.", 404);
  }

  if (!body.variantId && product.trackInventory && !product.allowBackorder && product.stockQuantity < body.quantity) {
    return jsonError("Insufficient stock for the requested product.", 409);
  }

  if (variant?.trackInventory && !variant.allowBackorder && variant.stockQuantity < body.quantity) {
    return jsonError("Insufficient stock for the requested variant.", 409);
  }

  const { cart, createdGuestToken } = await getOrCreateCart(session?.user?.id, guestToken);

  const existingItem = await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      productId: body.productId,
      variantId: body.variantId ?? null,
    },
  });

  if (existingItem) {
    const nextQuantity = existingItem.quantity + body.quantity;

    if (!body.variantId && product.trackInventory && !product.allowBackorder && product.stockQuantity < nextQuantity) {
      return jsonError("Insufficient stock for the requested product.", 409);
    }

    if (variant?.trackInventory && !variant.allowBackorder && variant.stockQuantity < nextQuantity) {
      return jsonError("Insufficient stock for the requested variant.", 409);
    }

    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: {
        quantity: {
          increment: body.quantity,
        },
      },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: body.productId,
        variantId: body.variantId ?? null,
        quantity: body.quantity,
      },
    });
  }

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
  const response = jsonOk(
    {
      cart: updatedCart,
      totals: {
        ...totals,
        discount,
        total: totals.subtotal - discount,
      },
      coupon,
    },
    { status: 201 },
  );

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
