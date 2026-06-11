import { auth } from "@/auth";
import { Prisma } from "@prisma/client";
import { computeCartTotals, findActiveCart, getCartContext } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

function couponDiscount(subtotal: number, coupon: { discountType: "PERCENTAGE" | "FIXED"; discountValue: unknown; maximumDiscount: unknown } | null) {
  if (!coupon) {
    return 0;
  }

  const rawValue = Number(coupon.discountValue);
  const calculated = coupon.discountType === "PERCENTAGE" ? subtotal * (rawValue / 100) : rawValue;
  const max = coupon.maximumDiscount ? Number(coupon.maximumDiscount) : calculated;
  return Math.min(calculated, max);
}

export async function POST(request: Request) {
  const session = await auth();
  const { guestToken } = await getCartContext();
  const cart = await findActiveCart(session?.user?.id, guestToken);

  if (!cart || cart.items.length === 0) {
    return jsonError("Cart is empty.", 409);
  }

  const body = (await request.json()) as {
    email?: string;
    phone?: string;
    shippingName?: string;
    shippingLine1?: string;
    shippingLine2?: string;
    shippingCity?: string;
    shippingState?: string;
    shippingPostalCode?: string;
    shippingCountry?: string;
    billingName?: string;
    billingLine1?: string;
    billingLine2?: string;
    billingCity?: string;
    billingState?: string;
    billingPostalCode?: string;
    billingCountry?: string;
  };

  const requiredFields = [
    body.email,
    body.shippingName,
    body.shippingLine1,
    body.shippingCity,
    body.shippingState,
    body.shippingPostalCode,
    body.shippingCountry,
  ];

  if (requiredFields.some((value) => !value?.trim())) {
    return jsonError("Shipping and contact information is incomplete.");
  }

  const totals = computeCartTotals(cart);
  const coupon = cart.couponCode
    ? await prisma.coupon.findUnique({
        where: { code: cart.couponCode },
      })
    : null;

  const discountAmount = couponDiscount(totals.subtotal, coupon);
  const shippingAmount = 0;
  const taxAmount = 0;
  const totalAmount = totals.subtotal - discountAmount + shippingAmount + taxAmount;
  const orderNumber = `ECO-${Date.now()}`;

  const order = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        userId: session?.user?.id,
        email: body.email!,
        phone: body.phone ?? null,
        subtotalAmount: totals.subtotal,
        discountAmount,
        shippingAmount,
        taxAmount,
        totalAmount,
        shippingName: body.shippingName!,
        shippingLine1: body.shippingLine1!,
        shippingLine2: body.shippingLine2 ?? null,
        shippingCity: body.shippingCity!,
        shippingState: body.shippingState!,
        shippingPostalCode: body.shippingPostalCode!,
        shippingCountry: body.shippingCountry!,
        items: {
          create: cart.items.map((item: (typeof cart.items)[number]) => {
            const unitPrice = Number(item.variant?.price ?? item.product.basePrice);
            return {
              productId: item.productId,
              variantId: item.variantId,
              productName: item.product.name,
              variantName: item.variant?.name ?? null,
              sku: item.variant?.sku ?? item.product.sku ?? null,
              quantity: item.quantity,
              unitPrice,
              totalPrice: unitPrice * item.quantity,
            };
          }),
        },
      },
      include: {
        items: true,
      },
    });

    if (coupon) {
      await tx.orderCoupon.create({
        data: {
          orderId: createdOrder.id,
          couponId: coupon.id,
          code: coupon.code,
          discount: discountAmount,
        },
      });

      await tx.coupon.update({
        where: { id: coupon.id },
        data: {
          usedCount: {
            increment: 1,
          },
        },
      });
    }

    for (const item of cart.items) {
      if (!item.variantId && item.product.trackInventory) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      if (item.variantId && item.variant?.trackInventory) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }
    }

    await tx.cart.update({
      where: { id: cart.id },
      data: {
        status: "CONVERTED",
        guestToken: null,
      },
    });

    return createdOrder;
  });

  return jsonOk({ order }, { status: 201 });
}
