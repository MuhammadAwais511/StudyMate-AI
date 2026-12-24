import { benefitItems } from "./landing-data";
import { SectionHeading } from "./section-heading";

export function BenefitsSection() {
  return (
    <section
      aria-labelledby="about-heading"
      className="border-y border-border bg-background-secondary/70 py-20 sm:py-24"
      id="about"
    >
      <div className="mx-auto max-w-7xl px-page">
        <SectionHeading
          align="left"
          description="StudyMate AI brings supportive tools and useful resources together, so you can spend more time learning with confidence."
          eyebrow="About StudyMate AI"
          id="about-heading"
          title="Built around the way students learn"
        />
        <div className="mt-8 max-w-4xl space-y-4 text-sm leading-7 text-secondary sm:text-base">
          <p>
            StudyMate AI is an AI-powered educational platform designed to make
            learning smarter, easier, and more accessible for students.
          </p>
          <p>
            Created and developed by Awais Ali Marfani, a student developer passionate
            about full-stack development, modern web technologies, and
            AI-powered applications.
          </p>
        </div>
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {benefitItems.map(({ description, icon: Icon, title }) => (
            <div className="flex gap-4" key={title}>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-accent">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-secondary">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
