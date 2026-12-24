import { ArrowRight, Sparkles } from "lucide-react";

import { LandingStartButton } from "./landing-start-button";

export function CallToActionSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="px-page py-20 sm:py-24"
      id="get-started"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-primary/15 via-card to-accent/10 px-6 py-14 text-center shadow-floating sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 -left-20 size-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto mb-5 flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
            <Sparkles aria-hidden="true" className="size-5" />
          </span>
          <h2
            className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            id="cta-heading"
          >
            Your Smarter Learning Journey Starts Here.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-secondary">
            Take the next step toward more focused study sessions and confident
            preparation.
          </p>
          <LandingStartButton className="mt-8">
            Get Started
            <ArrowRight aria-hidden="true" className="size-4" />
          </LandingStartButton>
        </div>
      </div>
    </section>
  );
}
