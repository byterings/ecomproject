import { auth } from "@/auth";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function POST(_: Request, context: { params: Promise<{ orderNumber: string }> }) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Authentication required.", 401);
  }

  const { orderNumber } = await context.params;
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
    },
  });

  if (!order || order.userId !== session.user.id) {
    return jsonError("Order not found.", 404);
  }

  if (!["PENDING", "CONFIRMED"].includes(order.status)) {
    return jsonError("This order can no longer be cancelled.", 409);
  }

  const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    for (const item of order.items) {
      if (item.variantId) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      }
    }

    return tx.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
      },
    });
  });

  return jsonOk({ order: updated });
}
