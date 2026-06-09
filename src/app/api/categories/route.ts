import { prisma } from "@/lib/prisma";
import { jsonOk } from "@/lib/response";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      children: {
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  return jsonOk(categories);
}
