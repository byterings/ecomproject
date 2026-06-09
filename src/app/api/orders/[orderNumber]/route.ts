import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function GET(_: Request, context: { params: Promise<{ orderNumber: string }> }) {
  const session = await auth();
  const { orderNumber } = await context.params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      coupons: true,
    },
  });

  if (!order) {
    return jsonError("Order not found.", 404);
  }

  const canAccess = session?.user?.role === "ADMIN" || (session?.user?.id && order.userId === session.user.id);

  if (!canAccess) {
    return jsonError("Forbidden.", 403);
  }

  return jsonOk({ order });
}
