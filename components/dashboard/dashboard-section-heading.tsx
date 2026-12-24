import type { ReactNode } from "react";

interface DashboardSectionHeadingProps {
  action?: ReactNode;
  description: string;
  title: string;
}

export function DashboardSectionHeading({
  action,
  description,
  title,
}: DashboardSectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-secondary">{description}</p>
      </div>
      {action}
    </div>
  );
}
