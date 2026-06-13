import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type OptionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  selected?: boolean;
  children: ReactNode;
};

export function OptionButton({ selected, className, children, ...props }: OptionButtonProps) {
  return (
    <button
      className={cn("option-button", selected && "is-selected", className)}
      aria-pressed={selected}
      {...props}
    >
      {children}
    </button>
  );
}
