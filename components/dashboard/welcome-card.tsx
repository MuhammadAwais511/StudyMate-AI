import { ArrowUpRight, Sparkles } from "lucide-react";

import { Card } from "@/components/ui";

interface WelcomeCardProps {
  fullName: string;
}

export function WelcomeCard({ fullName }: WelcomeCardProps) {
  return (
    <Card className="relative isolate overflow-hidden border-primary/20 bg-linear-to-br from-[#1b1740] via-[#151b30] to-[#10243c] p-6 sm:p-8 lg:p-10">
      <div
        aria-hidden="true"
        className="absolute -right-20 -top-32 -z-10 size-80 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-36 right-1/3 -z-10 size-72 rounded-full bg-accent/15 blur-3xl"
      />
      <div className="relative z-10 max-w-2xl">
        <span className="mb-4 inline-flex size-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-violet-200">
          <Sparkles aria-hidden="true" className="size-5" />
        </span>
        <p className="mb-2 text-sm font-medium text-violet-200">
          Your learning space
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Good Morning, {fullName}!{" "}
          <span aria-hidden="true" role="img">
            👋
          </span>
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
          Welcome back to StudyMate AI. Ready to continue learning?
        </p>
        <div className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-violet-200">
          <span>Small steps make progress</span>
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </div>
      </div>
    </Card>
  );
}
