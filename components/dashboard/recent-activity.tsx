"use client";

import { Card } from "@/components/ui";
import { DashboardSectionHeading } from "@/components/dashboard/dashboard-section-heading";
import { BookOpen, ClipboardCheck } from "lucide-react";
import { useEffect, useState } from "react";

interface Activity {
  title: string;
  category: string;
  date: string;
  kind: "material" | "quiz";
}

export function RecentActivity({ userId }: { userId: string }) {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    queueMicrotask(async () => {
      const items: Activity[] = [];
      try {
        const saved = window.localStorage.getItem(
          `studymate-quiz-completions:${userId}`,
        );
        const completions = saved
          ? (JSON.parse(saved) as Array<{ completedAt: string; percentage: number }>)
          : [];
        completions.slice(-5).forEach((completion) => {
          items.push({
            title: `Completed a quiz · ${completion.percentage}%`,
            category: "AI Quiz Generator",
            date: completion.completedAt,
            kind: "quiz",
          });
        });
      } catch {
        // Keep other available activity sources.
      }
      setActivities(items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6));
    });
  }, [userId]);

  return (
    <Card className="space-y-5 p-5 sm:p-6">
      <DashboardSectionHeading
        description="Recent activity recorded on this account/device."
        title="Recent activity"
      />
      {activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <BookOpen className="mx-auto size-5 text-secondary" />
          <p className="mt-3 text-sm font-medium">No recent activity yet</p>
          <p className="mt-1 text-xs text-secondary">
            Completed quizzes and published materials will appear here.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {activities.map((activity) => {
            const Icon = activity.kind === "quiz" ? ClipboardCheck : BookOpen;
            return (
              <li
                className="flex items-center gap-3 py-4 first:pt-0 last:pb-0"
                key={`${activity.title}-${activity.date}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-violet-300">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  <p className="mt-1 text-xs text-secondary">{activity.category}</p>
                </div>
                <time
                  className="hidden shrink-0 text-xs text-secondary sm:block"
                  dateTime={activity.date}
                >
                  {new Date(activity.date).toLocaleDateString()}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
