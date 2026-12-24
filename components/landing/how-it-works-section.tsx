import { ArrowRight } from "lucide-react";

import { Card, CardDescription, CardTitle } from "@/components/ui";
import { learningSteps } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function HowItWorksSection() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="py-20 sm:py-24"
      id="how-it-works"
    >
      <div className="mx-auto max-w-7xl px-page">
        <SectionHeading
          description="A simple path from deciding what to learn to feeling ready for what comes next."
          eyebrow="How it works"
          id="how-it-works-heading"
          title="Make each study session count"
        />
        <div className="grid gap-4 md:grid-cols-3">
          {learningSteps.map(({ description, icon: Icon, title }, index) => (
            <Card
              className="relative h-full border-border bg-card p-card"
              key={title}
            >
              <div className="mb-6 flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-accent/15 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="text-sm font-semibold tracking-widest text-secondary/60">
                  STEP 0{index + 1}
                </span>
              </div>
              <CardTitle>{title}</CardTitle>
              <CardDescription className="mt-2">{description}</CardDescription>
              {index < learningSteps.length - 1 ? (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute -right-3 top-1/2 z-10 hidden size-5 -translate-y-1/2 text-secondary/50 md:block"
                />
              ) : null}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
