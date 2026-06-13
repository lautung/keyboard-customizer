import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type SwatchProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  color: string;
  selected?: boolean;
};

export function Swatch({ label, color, selected, className, ...props }: SwatchProps) {
  return (
    <button
      className={cn("swatch", selected && "is-selected", className)}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      {...props}
    >
      <span style={{ background: color }} />
    </button>
  );
}
