"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { navItems } from "@/data/navigation";

export function MobileNavSheet() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <Button aria-label="Open menu" onClick={() => setOpen(true)} size="icon" variant="ghost">
        <Menu className="size-5" />
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-page items-center justify-between px-4 py-5">
            <Link className="text-3xl font-semibold text-foreground/75" href="/" onClick={() => setOpen(false)}>
              EcoEra
            </Link>
            <Button aria-label="Close menu" onClick={() => setOpen(false)} size="icon" variant="ghost">
              <X className="size-5" />
            </Button>
          </div>
          <nav aria-label="Mobile navigation" className="mx-auto grid max-w-page gap-2 px-4 pt-8 text-2xl">
            {navItems.map((item) => (
              <Link className="border-b border-border py-5" href={item.href} key={item.label} onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
