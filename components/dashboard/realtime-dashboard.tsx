"use client";

import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileText,
  RefreshCw,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Card } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { cn } from "@/utils/cn";

interface QuizCompletion {
  completedAt: string;
  percentage: number;
  score: number;
  total: number;
}

interface DashboardStats {
  studyMaterials: number;
  pastPapers: number | null;
}

function readQuizCompletions(userId: string) {
  try {
    const value = window.localStorage.getItem(
      `studymate-quiz-completions:${userId}`,
    );
    return value ? (JSON.parse(value) as QuizCompletion[]) : [];
  } catch {
    return [];
  }
}

export function RealtimeDashboard({ userId }: { userId: string }) {
  const [stats, setStats] = useState<DashboardStats>({
    studyMaterials: 0,
    pastPapers: null,
  });
  const [completions, setCompletions] = useState<QuizCompletion[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");

  const refreshStats = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/dashboard/stats", {
        cache: "no-store",
      });
      const data = (await response.json()) as DashboardStats & { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not refresh.");
      setStats({
        studyMaterials: data.studyMaterials,
        pastPapers: data.pastPapers,
      });
      setError("");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not refresh dashboard statistics.",
      );
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setCompletions(readQuizCompletions(userId));
      void refreshStats();
    });

    function syncCompletions() {
      setCompletions(readQuizCompletions(userId));
    }
    window.addEventListener("storage", syncCompletions);
    window.addEventListener("focus", syncCompletions);

    const supabase = createSupabaseBrowserClient();
    const channel = supabase
      .channel("dashboard-catalog")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "study_materials" },
        () => void refreshStats(),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "past_papers" },
        () => void refreshStats(),
      )
      .subscribe();

    return () => {
      window.removeEventListener("storage", syncCompletions);
      window.removeEventListener("focus", syncCompletions);
      void supabase.removeChannel(channel);
    };
  }, [refreshStats, userId]);

  const average =
    completions.length > 0
      ? Math.round(
          completions.reduce((sum, item) => sum + item.percentage, 0) /
            completions.length,
        )
      : 0;

  const cards = [
    {
      title: "Published study materials",
      value: String(stats.studyMaterials),
      description: "Live catalog count",
      icon: BookOpen,
      color: "text-violet-300",
      background: "bg-primary/15",
    },
    {
      title: "Past papers",
      value: stats.pastPapers === null ? "—" : String(stats.pastPapers),
      description:
        stats.pastPapers === null
          ? "Catalog not configured"
          : "Live catalog count",
      icon: FileText,
      color: "text-blue-300",
      background: "bg-accent/15",
    },
    {
      title: "Quizzes completed",
      value: String(completions.length),
      description:
        completions.length > 0
          ? `${average}% average score`
          : "No quizzes completed yet",
      icon: ClipboardCheck,
      color: "text-emerald-300",
      background: "bg-success/10",
    },
    {
      title: "Average quiz score",
      value: completions.length > 0 ? `${average}%` : "—",
      description: "Based on this device",
      icon: BarChart3,
      color: "text-amber-200",
      background: "bg-warning/10",
      progress: average,
    },
  ];

  return (
    <section aria-label="Realtime dashboard statistics" className="space-y-3">
      <div className="flex justify-end">
        <button
          className="inline-flex items-center gap-2 text-xs text-secondary transition hover:text-white"
          disabled={isRefreshing}
          onClick={() => void refreshStats()}
          type="button"
        >
          <RefreshCw className={cn("size-3.5", isRefreshing && "animate-spin")} />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>
      {error ? (
        <p className="rounded-xl border border-red-400/20 bg-red-400/8 p-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              className="flex min-h-40 flex-col justify-between p-5 transition-colors hover:border-border-strong"
              key={card.title}
            >
              <span
                className={cn(
                  "flex size-10 items-center justify-center rounded-xl",
                  card.background,
                  card.color,
                )}
              >
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div className="mt-5">
                <p className="text-2xl font-semibold tracking-tight">{card.value}</p>
                <h2 className="mt-1 text-sm font-medium">{card.title}</h2>
                <p className="mt-1 text-xs text-secondary">{card.description}</p>
                {card.progress !== undefined ? (
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-primary to-accent"
                      style={{ width: `${card.progress}%` }}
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
