import { cn } from "@/lib/utils";

const copy =
  "Experience the luxury of cotton that moves with you, designed for those who crave comfort without compromising on style. Your new favorite outfit awaits.";

export function RichTextBlurb({ quote = false, className }: { quote?: boolean; className?: string }) {
  return (
    <p className={cn("mx-auto max-w-[625px] text-center text-sm leading-6 text-foreground/75", className)}>
      {quote ? "\" " : null}
      {copy}
      {quote ? " \"" : null}
    </p>
  );
}
