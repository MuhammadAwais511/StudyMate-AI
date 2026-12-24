import Link from "next/link";

import { Badge, Card } from "@/components/ui";
import { DashboardSectionHeading } from "@/components/dashboard/dashboard-section-heading";
import { quickActions } from "@/components/dashboard/dashboard-data";

export function QuickActions() {
  return (
    <section aria-label="Quick actions" className="space-y-4">
      <DashboardSectionHeading
        description="Choose a study tool to continue."
        title="Quick actions"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon;
          const content = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex size-11 items-center justify-center rounded-xl ${action.iconBackground} ${action.iconColor}`}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                {action.href ? (
                  <Badge variant="secondary">Open</Badge>
                ) : (
                  <Badge variant="secondary">Coming soon</Badge>
                )}
              </div>
              <h3 className="mt-5 text-sm font-semibold text-foreground">
                {action.title}
              </h3>
              <p className="mt-1 text-sm leading-5 text-secondary">
                {action.description}
              </p>
            </>
          );

          if (action.href) {
            return (
              <Link
                className="group"
                href={action.href}
                key={action.title}
              >
                <Card className="flex min-h-48 flex-col p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-floating">
                  {content}
                </Card>
              </Link>
            );
          }

          return (
            <Card
              aria-disabled="true"
              className="flex min-h-48 flex-col p-5 transition-colors duration-200 hover:border-border-strong"
              key={action.title}
            >
              {content}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
