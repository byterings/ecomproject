"use client";

import Link from "next/link";
import { Heart, ShoppingBag, User } from "lucide-react";

import { useCartState } from "@/components/commerce/cart-provider";
import { Button } from "@/components/ui/button";

const actions = [
  { label: "Wishlist", icon: Heart, href: "/wishlist" },
  { label: "Shopping bag", icon: ShoppingBag, href: "/cart", countable: true },
  { label: "Account", icon: User, href: "/login" },
];

export function IconActions() {
  const { cartCount } = useCartState();

  return (
    <div className="flex items-center gap-1.5">
      {actions.map(({ label, icon: Icon, href, countable }) => (
        <Button aria-label={label} asChild className="relative text-foreground/80 hover:text-foreground" key={label} size="icon" variant="ghost">
          <Link href={href}>
            <Icon aria-hidden className="size-4" />
            {countable && cartCount > 0 ? (
              <span className="absolute right-1 top-1 inline-flex min-w-4 justify-center rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground">
                {cartCount}
              </span>
            ) : null}
          </Link>
        </Button>
      ))}
    </div>
  );
}
