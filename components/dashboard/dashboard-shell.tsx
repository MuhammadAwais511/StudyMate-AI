"use client";

import {
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import type { StudentProfile } from "@/utils/supabase/profile";
import { cn } from "@/utils/cn";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

interface DashboardShellProps {
  children: ReactNode;
  profile: StudentProfile;
}

export function DashboardShell({ children, profile }: DashboardShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] =
    useState(false);
  const pathname = usePathname();
  const isAiAssistantRoute = pathname === "/dashboard/ai-assistant";

  useEffect(() => {
    if (!isMobileSidebarOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileSidebarOpen(false);
        document.getElementById("dashboard-menu-toggle")?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidebarOpen]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    function resolvedTheme(preference: string) {
      return preference === "system"
        ? media.matches
          ? "light"
          : "dark"
        : preference;
    }
    function applyPreference(preference: string) {
      const resolved = resolvedTheme(preference);
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
    }

    const stored = localStorage.getItem("studymate-theme") || "system";
    applyPreference(stored);
    const handleSystemChange = () => {
      if ((localStorage.getItem("studymate-theme") || "system") === "system") {
        applyPreference("system");
      }
    };
    media.addEventListener("change", handleSystemChange);

    async function restoreSavedTheme() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data } = await supabase.auth.getUser();
        if (!data.user) return;
        const { data: preferences } = await supabase
          .from("user_preferences")
          .select("theme")
          .eq("user_id", data.user.id)
          .maybeSingle();
        if (preferences?.theme) {
          localStorage.setItem("studymate-theme", preferences.theme);
          applyPreference(preferences.theme);
        }
      } catch {
        // Stored/local system theme remains the fallback.
      }
    }
    void restoreSavedTheme();

    return () => media.removeEventListener("change", handleSystemChange);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar
        isMobileOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        isDesktopCollapsed={
          isAiAssistantRoute ? true : isDesktopSidebarCollapsed
        }
        onDesktopToggle={() => {
          if (!isAiAssistantRoute) {
            setIsDesktopSidebarCollapsed((collapsed) => !collapsed);
          }
        }}
      />
      <div
        className={cn(
          "min-h-screen min-w-0 transition-[padding] duration-300",
          "md:pl-20",
          !isAiAssistantRoute &&
            (isDesktopSidebarCollapsed ? "lg:pl-20" : "lg:pl-64"),
          isAiAssistantRoute && "lg:pl-20",
        )}
      >
        <DashboardHeader
          isMobileSidebarOpen={isMobileSidebarOpen}
          onMenuClick={() => setIsMobileSidebarOpen((isOpen) => !isOpen)}
          profile={profile}
          hideDesktopActions={isAiAssistantRoute}
        />
        <main
          className={cn(
            "mx-auto w-full",
            isAiAssistantRoute
              ? "max-w-none p-0"
              : "max-w-[1600px] px-3 py-4 sm:px-page sm:py-8 lg:py-10",
          )}
        >
          {children}
        </main>
        {!isAiAssistantRoute ? (
          <footer className="px-page pb-5 text-center text-[11px] text-secondary/70">
            Developed by Awais Ali Marfani
          </footer>
        ) : null}
      </div>
    </div>
  );
}
