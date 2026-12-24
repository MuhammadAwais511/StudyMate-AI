import { GraduationCap } from "lucide-react";
import Link from "next/link";

import { cn } from "@/utils/cn";

interface BrandProps {
  compact?: boolean;
  collapsed?: boolean;
  href?: string;
}

export function Brand({
  compact = false,
  collapsed = false,
  href = "#home",
}: BrandProps) {
  return (
    <Link
      aria-label="StudyMate AI home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg",
        compact &&
          "md:justify-center md:gap-0 lg:justify-start lg:gap-2.5",
        collapsed && "lg:justify-center lg:gap-0",
      )}
      href={href}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-linear-to-br from-primary to-accent text-white shadow-lg shadow-primary/20">
        <GraduationCap aria-hidden="true" className="size-5" />
      </span>
      {!collapsed ? (
        <span
          className={cn(
            "text-lg font-semibold tracking-tight text-foreground",
            compact && "md:hidden lg:inline",
          )}
        >
          StudyMate <span className="text-primary">AI</span>
        </span>
      ) : null}
    </Link>
  );
}
