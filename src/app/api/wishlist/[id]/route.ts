import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { jsonError, jsonOk } from "@/lib/response";

export async function DELETE(_: Request, context: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Authentication required.", 401);
  }

  const { id } = await context.params;
  const item = await prisma.wishlistItem.findUnique({
    where: { id },
  });

  if (!item || item.userId !== session.user.id) {
    return jsonError("Wishlist item not found.", 404);
  }

  await prisma.wishlistItem.delete({
    where: { id },
  });

  return jsonOk({ success: true });
}
