import { ArrowLeft, BookOpenText, BrainCircuit, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui";
import { Brand } from "@/components/landing/brand";

interface AuthShellProps {
  children: ReactNode;
  description: string;
  eyebrow: string;
  title: string;
}

export function AuthShell({
  children,
  description,
  eyebrow,
  title,
}: AuthShellProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_28%,rgba(139,92,246,0.12),transparent_35%),radial-gradient(ellipse_at_90%_82%,rgba(59,130,246,0.12),transparent_35%)]"
      />
      <div className="relative mx-auto max-w-7xl px-page py-5 sm:py-8">
        <header className="flex items-center justify-between gap-4">
          <Brand href="/" />
          <Link
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-secondary transition-colors hover:text-foreground"
            href="/"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>
        </header>

        <main className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-6xl items-center gap-10 py-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <aside className="hidden max-w-xl lg:block">
            <Badge className="gap-1.5" variant="primary">
              <Sparkles aria-hidden="true" className="size-3.5" />
              A brighter way to learn
            </Badge>
            <h2 className="mt-6 text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-foreground">
              Every big goal starts with{" "}
              <span className="bg-linear-to-r from-violet-300 to-blue-300 bg-clip-text text-transparent">
                one good study session.
              </span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-7 text-secondary">
              Find clarity, keep your study materials close, and build
              confidence one step at a time.
            </p>

            <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
              <div className="rounded-xl border border-border bg-card/80 p-4">
                <BrainCircuit aria-hidden="true" className="size-5 text-primary" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  Learning support
                </p>
                <p className="mt-1 text-xs leading-5 text-secondary">
                  Helpful explanations when you need them.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card/80 p-4">
                <BookOpenText aria-hidden="true" className="size-5 text-accent" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  Study resources
                </p>
                <p className="mt-1 text-xs leading-5 text-secondary">
                  A more focused place to prepare.
                </p>
              </div>
            </div>
          </aside>

          <section aria-labelledby="auth-panel-heading" className="mx-auto w-full max-w-lg">
            <Card className="overflow-hidden border-white/10 bg-card/95 p-0 shadow-floating">
              <CardHeader>
                <Badge className="w-fit" variant="primary">
                  {eyebrow}
                </Badge>
                <h1
                  className="mt-2 text-2xl sm:text-3xl"
                  id="auth-panel-heading"
                >
                  {title}
                </h1>
                <CardDescription className="text-sm leading-6">
                  {description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">{children}</CardContent>
            </Card>
          </section>
        </main>
      </div>
    </div>
  );
}
