import { NextResponse } from "next/server";

import { getProductBySlug } from "@/lib/catalog";
import { jsonOk } from "@/lib/response";

export async function GET(_: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return jsonOk(product);
}
