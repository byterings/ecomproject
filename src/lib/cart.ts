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

  const createdGuestToken = userId ? null : guestToken ?? randomUUID();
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

  return {
    subtotal,
    couponCode: cart.couponCode ?? null,
  };
}
