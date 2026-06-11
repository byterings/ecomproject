"use client";

import { Minus, Plus } from "lucide-react";

type QuantitySelectorProps = {
  disabled?: boolean;
  max?: number | null;
  min?: number;
  onChange: (value: number) => void;
  value: number;
};

export function QuantitySelector({ disabled, max, min = 1, onChange, value }: QuantitySelectorProps) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && (max === null || max === undefined || value < max);

  return (
    <div className="inline-flex items-center rounded-sm border">
      <button className="inline-flex h-11 w-11 items-center justify-center disabled:opacity-40" disabled={!canDecrease} onClick={() => onChange(value - 1)} type="button">
        <Minus className="size-4" />
      </button>
      <span className="inline-flex min-w-12 justify-center text-sm font-medium">{value}</span>
      <button className="inline-flex h-11 w-11 items-center justify-center disabled:opacity-40" disabled={!canIncrease} onClick={() => onChange(value + 1)} type="button">
        <Plus className="size-4" />
      </button>
    </div>
  );
}
