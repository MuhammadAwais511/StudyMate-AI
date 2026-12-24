import {
  Atom,
  BookOpenText,
  BrainCircuit,
  Check,
  Sparkles,
} from "lucide-react";

import { Badge, Card } from "@/components/ui";

export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-136 animate-[float_8s_ease-in-out_infinite]"
    >
      <div className="absolute -inset-8 rounded-full bg-linear-to-br from-primary/25 via-transparent to-accent/20 blur-3xl" />
      <Card className="relative overflow-hidden border-white/10 bg-card/95 p-0 shadow-floating">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-primary to-accent text-white">
              <BrainCircuit className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                StudyMate AI
              </p>
              <p className="text-xs text-secondary">Your learning space</p>
            </div>
          </div>
          <Badge variant="primary">Study preview</Badge>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-[1.15fr_0.85fr] sm:p-5">
          <div className="rounded-xl border border-border bg-background-secondary p-4">
            <div className="mb-5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-medium text-secondary">
                <BookOpenText className="size-4 text-primary" />
                STUDY MATERIAL
              </span>
              <span className="rounded-full border border-border px-2 py-1 text-[10px] text-secondary">
                Biology
              </span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              Photosynthesis
            </h2>
            <p className="mt-1 text-xs leading-5 text-secondary">
              A simple look at how plants turn light into energy.
            </p>
            <div className="mt-5 rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-2 text-xs text-foreground">
                <Atom className="size-4 text-accent" />
                Light + water + carbon dioxide
              </div>
              <div className="my-3 h-px bg-border" />
              <div className="flex items-center gap-2 text-xs text-secondary">
                <Check className="size-4 text-success" />
                Glucose + oxygen
              </div>
            </div>
            <div className="mt-4 flex gap-1.5">
              <span className="h-1.5 w-10 rounded-full bg-primary/80" />
              <span className="h-1.5 w-6 rounded-full bg-primary/30" />
              <span className="h-1.5 w-6 rounded-full bg-white/10" />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-primary/20 bg-linear-to-b from-primary/10 to-accent/5 p-4">
            <div>
              <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="size-5" />
              </span>
              <p className="text-sm font-semibold text-foreground">
                AI study assistant
              </p>
              <p className="mt-2 text-xs leading-5 text-secondary">
                Break complex ideas into clear, manageable explanations.
              </p>
            </div>
            <div className="mt-8 rounded-lg border border-white/10 bg-background/70 p-3">
              <p className="text-[10px] font-medium text-secondary">
                LEARN AT YOUR PACE
              </p>
              <p className="mt-1 text-xs text-foreground">
                Understand · Review · Practice
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border px-5 py-3 text-xs text-secondary">
          <span className="size-1.5 rounded-full bg-success" />
          Understand · Review · Practice
        </div>
      </Card>
      <div className="absolute -right-3 top-1/4 hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 shadow-card sm:flex">
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <BookOpenText className="size-4" />
        </span>
        <span className="text-xs font-medium text-foreground">
          Made for focused learning
        </span>
      </div>
    </div>
  );
}
