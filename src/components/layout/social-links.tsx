import { Facebook, Instagram, Linkedin } from "lucide-react";

const socials = [
  { label: "LinkedIn", icon: Linkedin },
  { label: "Instagram", icon: Instagram },
  { label: "Facebook", icon: Facebook },
];

export function SocialLinks() {
  return (
    <div className="flex justify-center gap-5 text-muted-foreground">
      {socials.map(({ label, icon: Icon }) => (
        <a aria-label={label} className="transition hover:text-foreground" href="#" key={label}>
          <Icon className="size-6" />
        </a>
      ))}
    </div>
  );
}
