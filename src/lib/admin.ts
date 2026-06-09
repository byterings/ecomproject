import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";

type SearchValue = string | string[] | undefined;

export type SearchParams = Record<string, SearchValue>;

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  return session;
}

export function readStringParam(value: SearchValue) {
  return typeof value === "string" ? value.trim() : "";
}

export function readPageParam(value: SearchValue) {
  const page = Number(typeof value === "string" ? value : "");
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function buildSearchHref(pathname: string, params: URLSearchParams, updates: Record<string, string | number | null | undefined>) {
  const next = new URLSearchParams(params);

  Object.entries(updates).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") {
      next.delete(key);
      return;
    }

    next.set(key, String(value));
  });

  const query = next.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export async function adminSignOut() {
  "use server";

  await signOut({ redirectTo: "/login" });
}
