import {
  Bell,
  ChevronDown,
  FileUser,
  Menu,
  Search,
} from "lucide-react";
import Link from "next/link";

import { Button, Input } from "@/components/ui";
import type { StudentProfile } from "@/utils/supabase/profile";

interface DashboardHeaderProps {
  isMobileSidebarOpen: boolean;
  onMenuClick: () => void;
  profile: StudentProfile;
  hideDesktopActions?: boolean;
}

export function DashboardHeader({
  isMobileSidebarOpen,
  onMenuClick,
  profile,
  hideDesktopActions = false,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-3 py-3 sm:px-page sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            id="dashboard-menu-toggle"
            aria-controls="dashboard-sidebar"
            aria-expanded={isMobileSidebarOpen}
            aria-label={
              isMobileSidebarOpen
                ? "Close dashboard navigation"
                : "Open dashboard navigation"
            }
            className={hideDesktopActions ? "grid md:grid" : "grid md:hidden"}
            onClick={onMenuClick}
            size="icon"
            variant="outline"
          >
            <Menu aria-hidden="true" className="size-5" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {hideDesktopActions ? "AI Assistant" : "Dashboard"}
            </h1>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <div className="relative hidden w-56 lg:block lg:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary"
            />
            <Input
              aria-label="Search coming soon"
              className="h-10 pl-9"
              disabled
              placeholder="Search coming soon"
              type="search"
              wrapperClassName="w-full"
            />
          </div>

          <details className="group relative hidden sm:block">
            <summary
              aria-label="Notifications (coming soon)"
              className="flex size-10 cursor-pointer list-none items-center justify-center rounded-lg border border-border bg-card text-secondary transition-colors hover:bg-card-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 [&::-webkit-details-marker]:hidden"
              title="Notifications coming soon"
            >
              <Bell aria-hidden="true" className="size-4" />
            </summary>
            <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-border bg-card p-4 shadow-floating">
              <p className="text-sm font-medium text-foreground">
                Notifications
              </p>
              <p className="mt-1 text-sm leading-5 text-secondary">
                Notifications will appear here when the account features are
                connected.
              </p>
            </div>
          </details>

          <details className="group relative">
            <summary
              aria-label={`Profile menu for ${profile.fullName}`}
              className="flex cursor-pointer list-none items-center gap-2 rounded-lg p-1 text-left transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 [&::-webkit-details-marker]:hidden"
              title="Open student profile"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-linear-to-br from-primary/30 to-accent/20 text-xs font-semibold text-foreground">
                {profile.initials}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block truncate text-sm font-medium text-foreground">
                  {profile.fullName}
                </span>
                <span className="block text-xs text-secondary">
                  {profile.classLabel}
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="hidden size-4 text-secondary sm:block"
              />
            </summary>
            <div className="absolute right-0 top-12 z-40 w-72 rounded-xl border border-border bg-card p-4 shadow-floating">
              <p className="truncate text-sm font-semibold text-foreground">
                {profile.fullName}
              </p>
              <p className="mt-1 break-all text-xs leading-5 text-secondary">
                {profile.email}
              </p>
              <p className="mt-2 text-xs font-medium text-violet-200">
                {profile.classLabel}
              </p>
              <Link
                className="mt-4 flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-white/5"
                href="/dashboard/profile"
              >
                <FileUser aria-hidden="true" className="size-4 text-primary" />
                View profile
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
