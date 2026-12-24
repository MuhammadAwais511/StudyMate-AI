import type { HTMLAttributes } from "react";

import { cn } from "@/utils/cn";

const badgeVariants = {
  primary: "border-primary/20 bg-primary/10 text-violet-200",
  secondary: "border-border bg-white/5 text-secondary",
  outline: "border-border-strong bg-transparent text-foreground",
  success: "border-success/20 bg-success/10 text-emerald-300",
  warning: "border-warning/20 bg-warning/10 text-amber-200",
  danger: "border-danger/20 bg-danger/10 text-rose-300",
} as const;

export type BadgeVariant = keyof typeof badgeVariants;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "secondary",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none transition-colors duration-200",
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  );
}
