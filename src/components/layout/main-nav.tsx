import Link from "next/link";

import { navItems } from "@/data/navigation";
import { cn } from "@/lib/utils";

export function MainNav({ className }: { className?: string }) {
  return (
    <nav aria-label="Main navigation" className={cn("hidden items-center gap-9 text-xs font-normal md:flex", className)}>
      {navItems.map((item) => (
        <Link className="text-foreground/85 transition hover:text-foreground" href={item.href} key={item.label}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
