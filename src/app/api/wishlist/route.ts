import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Authentication required.", 401);
  }

  const wishlist = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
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
    orderBy: {
      createdAt: "desc",
    },
  });

  return jsonOk({ items: wishlist });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Authentication required.", 401);
  }

  const body = (await request.json()) as {
    productId?: string;
    variantId?: string | null;
  };

  if (!body.productId) {
    return jsonError("productId is required.");
  }

  const existingItem = await prisma.wishlistItem.findFirst({
    where: {
      userId: session.user.id,
      productId: body.productId,
      variantId: body.variantId ?? null,
    },
  });

  const item = existingItem
    ? await prisma.wishlistItem.findUniqueOrThrow({
        where: { id: existingItem.id },
        include: {
          product: true,
          variant: true,
        },
      })
    : await prisma.wishlistItem.create({
        data: {
          userId: session.user.id,
          productId: body.productId,
          variantId: body.variantId ?? null,
        },
        include: {
          product: true,
          variant: true,
        },
      });

  return jsonOk({ item }, { status: 201 });
}
