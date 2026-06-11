"use client";

import { Star } from "lucide-react";

export function ReviewSummary({ count, average }: { count: number; average: number }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-4">
        <div className="text-4xl font-semibold tracking-tight text-foreground">{average.toFixed(1)}</div>
        <div>
          <div className="flex items-center gap-1 text-amber-500">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star className={`size-4 ${index < Math.round(average) ? "fill-current" : ""}`} key={index} />
            ))}
          </div>
          <p className="mt-1 text-sm text-foreground/72">{count} verified review{count === 1 ? "" : "s"}</p>
        </div>
      </div>
    </div>
  );
}
