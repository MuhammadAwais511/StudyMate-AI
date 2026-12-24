import { LoaderCircle } from "lucide-react";

import { cn } from "@/utils/cn";

const loadingSizes = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
} as const;

export interface LoadingProps {
  className?: string;
  label?: string;
  size?: keyof typeof loadingSizes;
}

export function Loading({
  className,
  label = "Loading",
  size = "md",
}: LoadingProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 text-sm text-secondary",
        className,
      )}
      role="status"
    >
      <LoaderCircle
        aria-hidden="true"
        className={cn(loadingSizes[size], "shrink-0 animate-spin text-primary")}
      />
      <span>{label}</span>
    </div>
  );
}
