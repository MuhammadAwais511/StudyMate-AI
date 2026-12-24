import { Card } from "@/components/ui";
import { dashboardStats } from "@/components/dashboard/dashboard-data";

export function StatsCards() {
  return (
    <section aria-label="Sample dashboard statistics">
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {dashboardStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Card
              className="flex min-h-40 flex-col justify-between p-5 transition-colors duration-200 hover:border-border-strong"
              key={stat.title}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ${stat.iconBackground} ${stat.iconColor}`}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                {stat.progress !== undefined ? (
                  <span className="text-xs text-secondary">This week</span>
                ) : null}
              </div>
              <div className="mt-5">
                <p className="text-2xl font-semibold tracking-tight text-foreground">
                  {stat.value}
                </p>
                <h2 className="mt-1 text-sm font-medium text-foreground">
                  {stat.title}
                </h2>
                <p className="mt-1 text-xs text-secondary">
                  {stat.description}
                </p>
                {stat.progress !== undefined ? (
                  <div
                    aria-label={`Sample study progress: ${stat.progress}%`}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={stat.progress}
                    className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      style={{ width: `${stat.progress}%` }}
                    />
                  </div>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
