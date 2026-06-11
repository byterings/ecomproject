"use client";

type VariantGroup = {
  name: string;
  values: string[];
};

export function VariantSelector({
  groups,
  selectedValues,
  onChange,
}: {
  groups: VariantGroup[];
  selectedValues: Record<string, string>;
  onChange: (groupName: string, value: string) => void;
}) {
  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.name}>
          <p className="text-sm font-medium text-foreground">{group.name}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {group.values.map((value) => {
              const active = selectedValues[group.name] === value;

              return (
                <button
                  className={`rounded-full border px-4 py-2 text-sm transition ${active ? "border-foreground bg-foreground text-background" : "border-border bg-background text-foreground/78"}`}
                  key={`${group.name}-${value}`}
                  onClick={() => onChange(group.name, value)}
                  type="button"
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
