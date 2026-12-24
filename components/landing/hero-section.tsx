import { ArrowDown, ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui";
import { LandingStartButton } from "./landing-start-button";
import { HeroVisual } from "./hero-visual";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden pb-20 pt-16 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-28"
      id="home"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_38%,rgba(139,92,246,0.18),transparent_43%),radial-gradient(ellipse_at_12%_82%,rgba(59,130,246,0.11),transparent_35%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-page lg:grid-cols-[1fr_0.95fr] lg:gap-10">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-violet-200">
            <Sparkles aria-hidden="true" className="size-3.5" />
            A brighter way to learn
          </div>
          <h1
            className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[4.25rem]"
            id="hero-heading"
          >
            Learn Smarter.{" "}
            <span className="block">Prepare Better.</span>
            <span className="block bg-gradient-to-r from-violet-300 via-purple-300 to-blue-300 bg-clip-text text-transparent">
              Achieve More.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-secondary sm:text-lg sm:leading-8">
            Your personal AI-powered learning companion. Access study
            materials, explore past papers and get instant help from AI.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LandingStartButton className="w-full sm:w-auto">
              Start Learning
              <ArrowRight aria-hidden="true" className="size-4" />
            </LandingStartButton>
            <Button
              className="w-full sm:w-auto"
              href="#features"
              size="lg"
              variant="outline"
            >
              Explore Features
              <ArrowDown aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
