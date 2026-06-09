import { Heart, ShoppingBag, User } from "lucide-react";

import { Button } from "@/components/ui/button";

const actions = [
  { label: "Wishlist", icon: Heart },
  { label: "Shopping bag", icon: ShoppingBag },
  { label: "Account", icon: User },
];

export function IconActions() {
  return (
    <div className="flex items-center gap-1.5">
      {actions.map(({ label, icon: Icon }) => (
        <Button aria-label={label} className="text-foreground/80 hover:text-foreground" key={label} size="icon" variant="ghost">
          <Icon aria-hidden className="size-5" />
        </Button>
      ))}
    </div>
  );
}
