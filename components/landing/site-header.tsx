"use client";

import { ChevronDown, Menu, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { FormMessage } from "@/components/auth/form-message";
import { Button } from "@/components/ui";
import {
  getAuthClientFailureMessage,
  getSupabaseAuthErrorMessage,
} from "@/utils/supabase/auth-errors";
import { getStudentProfile } from "@/utils/supabase/profile";
import { cn } from "@/utils/cn";
import { Brand } from "./brand";
import { navigationLinks, studyToolLinks } from "./navigation-links";

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDesktopStudyToolsOpen, setIsDesktopStudyToolsOpen] = useState(false);
  const [isMobileStudyToolsOpen, setIsMobileStudyToolsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const logoutInProgress = useRef(false);
  const desktopStudyToolsHovered = useRef(false);
  const mobileStudyToolsButton = useRef<HTMLButtonElement>(null);
  const { status, user, signOut } = useAuth();
  const router = useRouter();
  const profile = user ? getStudentProfile(user) : null;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape") {
      return;
    }

    if (isMenuOpen && isMobileStudyToolsOpen) {
      setIsMobileStudyToolsOpen(false);
      mobileStudyToolsButton.current?.focus();
    } else if (isMenuOpen) {
      setIsMenuOpen(false);
      event.currentTarget
        .querySelector<HTMLButtonElement>('[aria-controls="mobile-navigation"]')
        ?.focus();
    } else if (isDesktopStudyToolsOpen) {
      setIsDesktopStudyToolsOpen(false);
      event.currentTarget
        .querySelector<HTMLButtonElement>("#desktop-study-tools-button")
        ?.focus();
    }
  }

  function closeMenu() {
    setIsMenuOpen(false);
    setIsMobileStudyToolsOpen(false);
  }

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

      closeMenu();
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
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-xl"
      onKeyDown={handleKeyDown}
    >
      <div className="mx-auto max-w-7xl px-page">
        <nav
          aria-label="Main navigation"
          className="relative flex min-h-16 items-center justify-between gap-4 py-3"
        >
          <Brand />

          <div className="hidden items-center gap-7 lg:flex">
            {navigationLinks.map((link) => (
              <Link
                className="text-sm text-secondary transition-colors hover:text-foreground"
                href={link.href}
                key={link.href}
                onClick={() => setIsDesktopStudyToolsOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div
              className="relative"
              onMouseEnter={() => {
                desktopStudyToolsHovered.current = true;
                setIsDesktopStudyToolsOpen(true);
              }}
              onMouseLeave={() => {
                desktopStudyToolsHovered.current = false;
                setIsDesktopStudyToolsOpen(false);
              }}
            >
              <Button
                aria-controls="desktop-study-tools-menu"
                aria-expanded={isDesktopStudyToolsOpen}
                className="gap-1 px-2"
                id="desktop-study-tools-button"
                onClick={() => {
                  if (desktopStudyToolsHovered.current) {
                    setIsDesktopStudyToolsOpen(true);
                  } else {
                    setIsDesktopStudyToolsOpen((open) => !open);
                  }
                }}
                size="sm"
                variant="ghost"
              >
                Study Tools
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-4 transition-transform",
                    isDesktopStudyToolsOpen && "rotate-180",
                  )}
                />
              </Button>
              <div
                className={cn(
                  "absolute left-0 top-full z-50 w-72 pt-2",
                  !isDesktopStudyToolsOpen && "hidden",
                )}
                id="desktop-study-tools-menu"
              >
                <ul className="space-y-1 rounded-xl border border-border bg-background-secondary p-2 shadow-floating">
                  <StudyToolLinks
                    onNavigate={() => setIsDesktopStudyToolsOpen(false)}
                  />
                </ul>
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {status === "loading" ? (
              <span
                className="px-3 text-sm text-secondary"
                role="status"
              >
                Checking session...
              </span>
            ) : user && profile ? (
              <>
                <div
                  className="hidden max-w-36 flex-col text-right leading-tight xl:flex"
                  title={user.email ?? undefined}
                >
                  <span className="truncate text-sm font-medium text-foreground">
                    {profile.fullName}
                  </span>
                  <span className="truncate text-xs text-secondary">
                    {profile.email}
                  </span>
                </div>
                <span
                  className="max-w-32 truncate text-sm font-medium text-foreground xl:hidden"
                  title={profile.fullName}
                >
                  {profile.fullName}
                </span>
                <Button href="/dashboard" size="sm">
                  Dashboard
                </Button>
                <Button
                  aria-busy={isLoggingOut}
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  size="sm"
                  variant="ghost"
                >
                  {isLoggingOut ? "Logging out..." : "Log out"}
                </Button>
              </>
            ) : (
              <>
                <Button href="/login" size="sm" variant="ghost">
                  Log in
                </Button>
                <Button href="/signup" size="sm">
                  Get Started
                </Button>
              </>
            )}
          </div>

          <Button
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden"
            onClick={() => setIsMenuOpen((open) => !open)}
            size="icon"
            variant="ghost"
          >
            {isMenuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </Button>

          <div
            className={cn(
              "absolute left-0 right-0 top-full mt-2 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-xl border border-border bg-background-secondary p-3 shadow-floating lg:hidden",
              isMenuOpen ? "block" : "hidden",
            )}
            id="mobile-navigation"
          >
            <div className="flex flex-col gap-1">
              {navigationLinks.map((link) => (
                <Link
                  className="rounded-lg px-3 py-2.5 text-sm text-secondary transition-colors hover:bg-white/5 hover:text-foreground"
                  href={link.href}
                  key={link.href}
                  onClick={closeMenu}
                >
                  {link.label}
                </Link>
              ))}
              <div>
                <button
                  aria-controls="mobile-study-tools-menu"
                  aria-expanded={isMobileStudyToolsOpen}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-secondary transition-colors hover:bg-white/5 hover:text-foreground"
                  onClick={() =>
                    setIsMobileStudyToolsOpen((open) => !open)
                  }
                  ref={mobileStudyToolsButton}
                  type="button"
                >
                  Study Tools
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "size-4 transition-transform",
                      isMobileStudyToolsOpen && "rotate-180",
                    )}
                  />
                </button>
                <ul
                  className={cn(
                    "ml-3 mt-1 space-y-1 border-l border-border pl-2",
                    !isMobileStudyToolsOpen && "hidden",
                  )}
                  id="mobile-study-tools-menu"
                >
                  <StudyToolLinks mobile onNavigate={closeMenu} />
                </ul>
              </div>
              <div className="mt-2 border-t border-border pt-3">
                {status === "loading" ? (
                  <p className="px-3 py-2 text-sm text-secondary" role="status">
                    Checking session...
                  </p>
                ) : user && profile ? (
                  <>
                    <div className="px-3 pb-2">
                      <p className="truncate text-sm font-medium text-foreground">
                        {profile.fullName}
                      </p>
                      <p className="truncate text-xs text-secondary">
                        {profile.email}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        className="w-full"
                        href="/dashboard"
                        onClick={closeMenu}
                        size="sm"
                      >
                        Dashboard
                      </Button>
                      <Button
                        aria-busy={isLoggingOut}
                        className="w-full"
                        disabled={isLoggingOut}
                        onClick={handleLogout}
                        size="sm"
                        variant="outline"
                      >
                        {isLoggingOut ? "Logging out..." : "Log out"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      className="w-full"
                      href="/login"
                      onClick={closeMenu}
                      size="sm"
                      variant="outline"
                    >
                      Log in
                    </Button>
                    <Button
                      className="w-full"
                      href="/signup"
                      onClick={closeMenu}
                      size="sm"
                    >
                      Get Started
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
        {logoutError ? (
          <div className="pb-3">
            <FormMessage message={logoutError} variant="error" />
          </div>
        ) : null}
      </div>
    </header>
  );
}

function StudyToolLinks({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  return studyToolLinks.map(({ href, icon, label }) => {
    const Icon = icon as LucideIcon;
    const className = cn(
      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
      mobile ? "text-secondary hover:bg-white/5 hover:text-foreground" : "",
      href
        ? "text-secondary hover:bg-white/5 hover:text-foreground"
        : "cursor-not-allowed text-secondary/60",
    );

    return (
      <li key={label}>
        {href ? (
          <Link className={className} href={href} onClick={onNavigate}>
            <Icon aria-hidden="true" className="size-4 shrink-0 text-primary" />
            <span>{label}</span>
          </Link>
        ) : (
          <div className={className}>
            <Icon
              aria-hidden="true"
              className="size-4 shrink-0 text-secondary/70"
            />
            <span>{label}</span>
            <span className="ml-auto rounded-full border border-border px-2 py-0.5 text-[10px] uppercase tracking-wide text-secondary">
              Soon
            </span>
          </div>
        )}
      </li>
    );
  });
}
