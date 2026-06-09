import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  copy,
  className,
}: {
  title: string;
  copy?: string;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-3xl text-center", className)}>
      <h1 className="text-2xl font-medium leading-tight md:text-3xl">{title}</h1>
      {copy ? <p className="mt-5 text-base leading-7 text-foreground/75 md:text-lg">{copy}</p> : null}
    </div>
  );
}
