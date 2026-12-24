import { Inbox, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";

import { cn } from "@/utils/cn";

export interface EmptyStateProps {
  action?: ReactNode;
  className?: string;
  description?: string;
  icon?: LucideIcon;
  title: string;
}

export function EmptyState({
  action,
  className,
  description,
  icon: Icon = Inbox,
  title,
}: EmptyStateProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "mx-auto flex w-full max-w-lg flex-col items-center rounded-xl border border-border bg-card px-6 py-10 text-center sm:px-8",
        className,
      )}
    >
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
      </span>
      <h2
        className="text-base font-semibold tracking-tight text-foreground"
        id={titleId}
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-6 text-secondary">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </section>
  );
}
