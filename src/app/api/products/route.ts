import { NextRequest } from "next/server";

import { listProducts } from "@/lib/catalog";
import { parseNumber, parseStringArray } from "@/lib/request";
import { jsonOk } from "@/lib/response";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category");
  const brand = searchParams.get("brand");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const sort = searchParams.get("sort");
  const page = parseNumber(searchParams.get("page"), 1);
  const limit = parseNumber(searchParams.get("limit"), 12);

  const products = await listProducts({
    q,
    category,
    brand,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    size: parseStringArray(searchParams.get("size")),
    color: parseStringArray(searchParams.get("color")),
    sort,
    page,
    limit,
  });

  return jsonOk(products);
}
