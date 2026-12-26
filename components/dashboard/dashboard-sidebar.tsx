"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { useRef, useState } from "react";

import { FormMessage } from "@/components/auth/form-message";
import { Brand } from "@/components/landing/brand";
import { Button } from "@/components/ui";
import {
  accountNavigation,
  primaryNavigation,
} from "@/components/dashboard/dashboard-data";
import { cn } from "@/utils/cn";
import { useAuth } from "@/components/auth/auth-provider";
import {
  getAuthClientFailureMessage,
  getSupabaseAuthErrorMessage,
} from "@/utils/supabase/auth-errors";

interface DashboardSidebarProps {
  isMobileOpen: boolean;
  onClose: () => void;
  isDesktopCollapsed: boolean;
  onDesktopToggle: () => void;
}

export function DashboardSidebar({
  isMobileOpen,
  onClose,
  isDesktopCollapsed,
  onDesktopToggle,
}: DashboardSidebarProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const logoutInProgress = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useAuth();

  async function handleLogout() {
    if (logoutInProgress.current) {
      return;
    }

    logoutInProgress.current = true;
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      const error = await signOut();

      if (error) {
        setLogoutError(getSupabaseAuthErrorMessage(error, "sign-out"));
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      setLogoutError(getAuthClientFailureMessage(error, "sign-out"));
    } finally {
      logoutInProgress.current = false;
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      {isMobileOpen ? (
        <button
          aria-label="Close dashboard navigation"
          className="fixed inset-0 z-40 cursor-default bg-background/75 backdrop-blur-sm md:hidden"
          onClick={onClose}
          type="button"
        />
      ) : null}
      <aside
        id="dashboard-sidebar"
        aria-label="Student dashboard navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[min(19rem,calc(100vw-3rem))] flex-col border-r border-border bg-background-secondary px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] shadow-floating transition-[width,transform] duration-300 md:w-20 md:px-3 md:shadow-none lg:px-3",
          isDesktopCollapsed ? "lg:w-20" : "lg:w-64",
          isMobileOpen
            ? "translate-x-0"
            : "hidden -translate-x-full md:flex md:translate-x-0",
        )}
      >
        <div
          className={cn(
            "mb-8 flex min-h-10 items-center justify-between md:flex-col md:gap-2 lg:flex-row",
            isDesktopCollapsed && "lg:flex-col",
          )}
        >
          <Brand compact collapsed={isDesktopCollapsed} href="/" />
          <Button
            aria-label={
              isDesktopCollapsed
                ? "Expand dashboard navigation"
                : "Collapse dashboard navigation"
            }
            className="hidden md:grid"
            onClick={onDesktopToggle}
            size="icon"
            variant="ghost"
          >
            {isDesktopCollapsed ? (
              <PanelLeftOpen aria-hidden="true" className="size-5" />
            ) : (
              <PanelLeftClose aria-hidden="true" className="size-5" />
            )}
          </Button>
          <Button
            aria-label="Close dashboard navigation"
            className="md:hidden"
            onClick={onClose}
            size="icon"
            variant="ghost"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-6">
          <NavigationGroup
            activePath={pathname}
            items={primaryNavigation}
            label="Workspace"
            onNavigate={onClose}
            isCollapsed={isDesktopCollapsed}
          />
          <NavigationGroup
            activePath={pathname}
            items={accountNavigation}
            label="Account"
            onNavigate={onClose}
            isCollapsed={isDesktopCollapsed}
          />
        </nav>

        <div className="border-t border-border pt-4">
          {logoutError ? (
            <div className="mb-3">
              <FormMessage message={logoutError} variant="error" />
            </div>
          ) : null}
          <Button
            aria-label={isLoggingOut ? "Logging out" : "Log out"}
            aria-busy={isLoggingOut}
            className="w-full justify-start text-secondary md:justify-center lg:justify-start"
            disabled={isLoggingOut}
            onClick={handleLogout}
            variant="ghost"
          >
            <LogOut aria-hidden="true" className="size-5 shrink-0" />
            <span
              className={cn(
                "md:hidden lg:inline",
                isDesktopCollapsed && "lg:hidden",
              )}
            >
              {isLoggingOut ? "Logging out..." : "Log out"}
            </span>
          </Button>
          <p
            className={cn(
              "mt-4 hidden px-3 text-xs leading-5 text-secondary/70 lg:block",
              isDesktopCollapsed && "lg:hidden",
            )}
          >
            Student tools and account features are coming soon.
          </p>
        </div>
      </aside>
    </>
  );
}

interface NavigationGroupProps {
  activePath: string;
  items: typeof primaryNavigation;
  label: string;
  onNavigate: () => void;
  isCollapsed: boolean;
}

function NavigationGroup({
  activePath,
  items,
  label,
  onNavigate,
  isCollapsed,
}: NavigationGroupProps) {
  return (
    <div>
      <p
        className={cn(
          "mb-2 hidden px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary/70 lg:block",
          isCollapsed && "lg:hidden",
        )}
      >
        {label}
      </p>
      <ul className="space-y-1">
        {items.map(({ href, icon: Icon, label: itemLabel }) => {
          const isActive = href === activePath;

          return (
            <li key={itemLabel}>
              {href ? (
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors md:justify-center md:px-0 lg:justify-start lg:px-3",
                    isActive
                      ? "bg-primary/15 font-medium text-violet-200"
                      : "text-secondary hover:bg-white/5 hover:text-foreground",
                  )}
                  href={href}
                  onClick={onNavigate}
                  title={itemLabel}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span
                    className={cn(
                      "truncate md:hidden lg:inline",
                      isCollapsed && "lg:hidden",
                    )}
                  >
                    {itemLabel}
                  </span>
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex min-h-11 cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm text-secondary/60 md:justify-center md:px-0 lg:justify-start lg:px-3"
                  title={`${itemLabel} — coming soon`}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span
                    className={cn(
                      "truncate md:hidden lg:inline",
                      isCollapsed && "lg:hidden",
                    )}
                  >
                    {itemLabel}
                    <span className="sr-only">, coming soon</span>
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
