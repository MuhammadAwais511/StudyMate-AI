import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui";
import { featureItems } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function FeaturesSection() {
  return (
    <section
      aria-labelledby="features-heading"
      className="border-y border-border bg-background-secondary/70 py-20 sm:py-24"
      id="features"
    >
      <div className="mx-auto max-w-7xl px-page">
        <SectionHeading
          description="Everything you need to make study time more focused, useful, and your own."
          eyebrow="A better way to study"
          id="features-heading"
          title="Tools for every step of learning"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featureItems.map(({ description, icon: Icon, id, title }) => (
            <Card
              className="group h-full border-border bg-card transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-floating"
              id={id}
              key={id}
            >
              <CardHeader>
                <span className="mb-3 flex size-11 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary/15">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
