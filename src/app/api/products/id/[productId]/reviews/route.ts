import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function GET(_: Request, context: { params: Promise<{ productId: string }> }) {
  const { productId } = await context.params;

  const reviews = await prisma.review.findMany({
    where: {
      productId,
      status: "APPROVED",
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return jsonOk({ reviews });
}

export async function POST(request: Request, context: { params: Promise<{ productId: string }> }) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Authentication required.", 401);
  }

  const { productId } = await context.params;
  const body = (await request.json()) as {
    rating?: number;
    title?: string;
    body?: string;
    orderId?: string;
  };

  if (!body.rating || body.rating < 1 || body.rating > 5) {
    return jsonError("Rating must be between 1 and 5.");
  }

  const verifiedOrder = await prisma.order.findFirst({
    where: {
      id: body.orderId,
      userId: session.user.id,
      items: {
        some: {
          productId,
        },
      },
    },
    select: { id: true },
  });

  if (!verifiedOrder) {
    return jsonError("Only verified purchasers can leave reviews.", 403);
  }

  const review = await prisma.review.create({
    data: {
      userId: session.user.id,
      productId,
      orderId: verifiedOrder.id,
      rating: body.rating,
      title: body.title?.trim() || null,
      body: body.body?.trim() || null,
    },
  });

  return jsonOk({ review }, { status: 201 });
}
