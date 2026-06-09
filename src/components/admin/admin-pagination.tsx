import Link from "next/link";

import { Button } from "@/components/ui/button";
import { buildSearchHref } from "@/lib/admin";

export function AdminPagination({
  pathname,
  page,
  totalPages,
  searchParams,
}: {
  pathname: string;
  page: number;
  totalPages: number;
  searchParams: URLSearchParams;
}) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border bg-card px-5 py-4">
      <p className="text-sm text-foreground/72">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button asChild disabled={page <= 1} size="sm" variant="ghost">
          <Link href={buildSearchHref(pathname, searchParams, { page: page - 1 })}>Previous</Link>
        </Button>
        <Button asChild disabled={page >= totalPages} size="sm">
          <Link href={buildSearchHref(pathname, searchParams, { page: page + 1 })}>Next</Link>
        </Button>
      </div>
    </div>
  );
}
