import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

import { prisma } from "@/lib/prisma";

export async function getCartContext() {
  const cookieStore = await cookies();
  const guestToken = cookieStore.get("guest_cart_token")?.value ?? null;

  return { guestToken };
}

export async function findActiveCart(userId?: string | null, guestToken?: string | null) {
  if (userId) {
    return prisma.cart.findFirst({
      where: {
        userId,
        status: "ACTIVE",
      },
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
      orderBy: {
        updatedAt: "desc",
      },
    });
  }

  if (guestToken) {
    return prisma.cart.findFirst({
      where: {
        guestToken,
        status: "ACTIVE",
      },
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
  }

  return null;
}

export async function getOrCreateCart(userId?: string | null, guestToken?: string | null) {
  const existingCart = await findActiveCart(userId, guestToken);

  if (existingCart) {
    return {
      cart: existingCart,
      guestToken,
      createdGuestToken: null as string | null,
    };
  }

  let createdGuestToken = userId ? null : guestToken ?? randomUUID();

  if (createdGuestToken) {
    const tokenInUse = await prisma.cart.findFirst({
      where: {
        guestToken: createdGuestToken,
      },
      select: {
        id: true,
      },
    });

    if (tokenInUse) {
      createdGuestToken = randomUUID();
    }
  }

  const cart = await prisma.cart.create({
    data: {
      userId: userId ?? undefined,
      guestToken: createdGuestToken ?? undefined,
      status: "ACTIVE",
    },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
    },
  });

  return {
    cart,
    guestToken: createdGuestToken,
    createdGuestToken,
  };
}

export function computeCartTotals(cart: {
  items: Array<{
    quantity: number;
    product: { basePrice: unknown };
    variant: { price: unknown } | null;
  }>;
  couponCode?: string | null;
}) {
  const subtotal = cart.items.reduce((sum, item) => {
    const unitPrice = Number(item.variant?.price ?? item.product.basePrice);
    return sum + unitPrice * item.quantity;
  }, 0);
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    subtotal,
    itemCount,
    couponCode: cart.couponCode ?? null,
  };
}

export function computeCouponDiscount(
  subtotal: number,
  coupon: { discountType: "PERCENTAGE" | "FIXED"; discountValue: unknown; maximumDiscount: unknown } | null,
) {
  if (!coupon) {
    return 0;
  }

  const rawValue = Number(coupon.discountValue);
  const calculated = coupon.discountType === "PERCENTAGE" ? subtotal * (rawValue / 100) : rawValue;
  const max = coupon.maximumDiscount ? Number(coupon.maximumDiscount) : calculated;
  return Math.min(calculated, max);
}
