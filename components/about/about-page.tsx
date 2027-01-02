import {
  ArrowRight,
  BrainCircuit,
  Braces,
  CalendarDays,
  Cloud,
  Code2,
  Database,
  ExternalLink,
  FileQuestion,
  FileText,
  FolderOpen,
  GraduationCap,
  Library,
  Palette,
  Settings,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui";
import { LandingStartButton } from "@/components/landing/landing-start-button";
import { HeroVisual } from "@/components/landing/hero-visual";
import { cn } from "@/utils/cn";

const features = [
  {
    title: "AI Study Assistant",
    description: "Gemini-powered explanations and study support for difficult topics.",
    icon: BrainCircuit,
  },
  {
    title: "Study Materials",
    description: "Find and organize educational PDFs and focused learning resources.",
    icon: FolderOpen,
  },
  {
    title: "AI Quiz Generator",
    description: "Generate and attempt educational quizzes to reinforce key concepts.",
    icon: FileQuestion,
  },
  {
    title: "Study Planner",
    description: "Plan study sessions, manage tasks and stay focused on your goals.",
    icon: CalendarDays,
  },
  {
    title: "Past Papers",
    description: "Access previous examination papers for purposeful exam practice.",
    icon: FileText,
  },
  {
    title: "My Library",
    description: "Save and organize helpful learning resources in one place.",
    icon: Library,
  },
  {
    title: "User Settings",
    description: "Manage your profile, preferences and learning setup.",
    icon: Settings,
  },
] as const;

const technologies = [
  { name: "Next.js", detail: "App Router", icon: Braces },
  { name: "React", detail: "UI library", icon: Code2 },
  { name: "TypeScript", detail: "Type safety", icon: Braces },
  { name: "Tailwind CSS", detail: "Responsive design", icon: Palette },
  { name: "Supabase", detail: "Auth & data", icon: Database },
  { name: "Google Gemini AI", detail: "AI assistance", icon: Sparkles },
  { name: "Vercel", detail: "Deployment", icon: Cloud },
] as const;

function SectionHeading({
  eyebrow,
  title,
  description,
  id,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description: string;
  id: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-3xl", align === "left" ? "text-left" : "mx-auto text-center")}>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        {eyebrow}
      </p>
      <h2
        className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        id={id}
      >
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-secondary">{description}</p>
    </div>
  );
}

export function AboutPage() {
  return (
    <>
      <section
        aria-labelledby="about-hero-heading"
        className="relative isolate overflow-hidden pb-20 pt-16 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24"
      >
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_32%,rgba(139,92,246,0.16),transparent_42%),radial-gradient(ellipse_at_10%_78%,rgba(59,130,246,0.10),transparent_36%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-page lg:grid-cols-[1fr_0.95fr] lg:gap-10">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-medium text-violet-200">
              <Sparkles aria-hidden="true" className="size-3.5" />
              About StudyMate AI
            </div>
            <h1
              className="text-4xl font-semibold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[4.25rem]"
              id="about-hero-heading"
            >
              Empowering Students to{" "}
              <span className="bg-gradient-to-r from-violet-300 via-purple-300 to-blue-300 bg-clip-text text-transparent">
                Learn Smarter.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-secondary sm:text-lg sm:leading-8">
              StudyMate AI is an AI-powered educational platform that brings study
              materials, focused assistance and practical planning tools together
              in one thoughtfully designed learning experience.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button className="w-full sm:w-auto" href="#features" size="lg">
                Explore Features
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
              <Button
                className="w-full sm:w-auto"
                href="#developer"
                size="lg"
                variant="outline"
              >
                <UserRound aria-hidden="true" className="size-4" />
                Meet the Developer
              </Button>
            </div>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section
        aria-labelledby="purpose-heading"
        className="border-y border-border bg-background-secondary/70 py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-page">
          <div className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
            <SectionHeading
              align="left"
              description="StudyMate AI was created to give students a more organized, approachable and useful place to learn."
              eyebrow="About the platform"
              id="purpose-heading"
              title="Built to make learning feel more manageable"
            />
            <div className="space-y-5 text-sm leading-7 text-secondary sm:text-base">
              <p>
                Students often move between notes, PDFs, past papers, quizzes and
                study schedules without a clear shared workspace. StudyMate AI
                brings these essential learning activities into a single platform,
                helping learners spend less time searching for direction and more
                time making progress.
              </p>
              <p>
                The platform was created to solve practical study challenges:
                scattered resources, difficult concepts, limited organization and
                the need for more consistent preparation. AI can make learning more
                accessible by helping explain topics, generate practice questions
                and support more focused study sessions.
              </p>
              <p>
                Our vision is a better digital learning experience where students
                can organize their materials, understand challenging ideas and take
                greater control of their education through useful and approachable
                technology.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="developer-heading"
        className="py-20 sm:py-24"
        id="developer"
      >
        <div className="mx-auto max-w-7xl px-page">
          <div className="grid items-center gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
            <div className="mx-auto w-full max-w-md lg:mx-0">
              <div className="group relative">
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/25 via-transparent to-accent/20 blur-2xl transition-opacity duration-300 group-hover:opacity-90" />
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-border-strong bg-card p-3 shadow-floating">
                  <div className="relative h-full w-full overflow-hidden rounded-[1.25rem] border border-border bg-background-secondary">
                    <Image
                      alt="Muhammad Awais, Founder and Developer of StudyMate AI"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      fill
                      priority
                      sizes="(max-width: 1024px) 80vw, 34vw"
                      src="/muhammad-awais.png"
                    />
                  </div>
                </div>
                <div className="absolute -bottom-5 left-5 right-5 rounded-xl border border-border-strong bg-card/95 px-4 py-3 shadow-floating backdrop-blur-xl sm:left-8 sm:right-auto sm:min-w-64">
                  <p className="text-sm font-semibold text-foreground">Muhammad Awais</p>
                  <p className="mt-1 text-xs text-secondary">Founder &amp; Developer</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Meet the developer
              </p>
              <h2
                className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
                id="developer-heading"
              >
                Building technology that makes learning useful
              </h2>
              <p className="mt-5 text-base leading-7 text-secondary">
                Muhammad Awais is the Founder &amp; Developer of StudyMate AI,
                with interests in full-stack development, artificial intelligence
                and building useful technology products.
              </p>
              <p className="mt-4 text-base leading-7 text-secondary">
                StudyMate AI grew from a motivation to transform common study
                challenges into an accessible digital experience. The goal is to
                connect thoughtful product design, modern web development and AI
                assistance in one platform created around real student needs.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-card p-4">
                  <Code2 aria-hidden="true" className="size-5 text-primary" />
                  <p className="mt-3 text-sm font-semibold text-foreground">Web Development</p>
                  <p className="mt-1 text-sm leading-6 text-secondary">
                    Creating dependable, responsive and polished digital products.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                  <BrainCircuit aria-hidden="true" className="size-5 text-accent" />
                  <p className="mt-3 text-sm font-semibold text-foreground">Artificial Intelligence</p>
                  <p className="mt-1 text-sm leading-6 text-secondary">
                    Exploring practical ways AI can improve learning and productivity.
                  </p>
                </div>
              </div>
              <Button
                className="mt-7"
                href="https://github.com/MuhammadAwais511"
                rel="noopener noreferrer"
                size="lg"
                target="_blank"
              >
                View GitHub Profile
                <ExternalLink aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="features-heading"
        className="border-y border-border bg-background-secondary/70 py-20 sm:py-24"
        id="features"
      >
        <div className="mx-auto max-w-7xl px-page">
          <SectionHeading
            description="A complete set of tools designed to help students organize, understand and practice."
            eyebrow="Key features"
            id="features-heading"
            title="Everything you need to study with purpose"
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {features.map(({ description, icon: Icon, title }) => (
              <article
                className="group rounded-xl border border-border bg-card p-5 shadow-card transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-floating"
                key={title}
              >
                <span className="flex size-11 items-center justify-center rounded-xl border border-primary/15 bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary/15">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="technology-heading"
        className="py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-page">
          <SectionHeading
            description="Modern tools selected for a responsive, secure and scalable learning experience."
            eyebrow="Technology stack"
            id="technology-heading"
            title="Built with modern, production-ready technology"
          />
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {technologies.map(({ detail, icon: Icon, name }) => (
              <div
                className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-border bg-card px-3 py-5 text-center shadow-card"
                key={name}
              >
                <span className="flex size-12 items-center justify-center rounded-2xl border border-border-strong bg-background-secondary text-primary">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-4 text-sm font-semibold text-foreground">{name}</h3>
                <p className="mt-1 text-xs text-secondary">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="Mission and vision"
        className="border-y border-border bg-background-secondary/70 py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-4 px-page md:grid-cols-2">
          <article className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/12 via-card to-card p-7 sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" />
            <span className="relative flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
              <Target aria-hidden="true" className="size-5" />
            </span>
            <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Our mission
            </p>
            <h2 className="relative mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Make learning more organized, accessible and effective
            </h2>
            <p className="relative mt-4 text-sm leading-7 text-secondary sm:text-base">
              Make learning more organized, accessible and effective through useful
              technology and AI.
            </p>
          </article>
          <article className="relative overflow-hidden rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/10 via-card to-card p-7 sm:p-9">
            <div className="pointer-events-none absolute -bottom-16 -left-16 size-48 rounded-full bg-accent/10 blur-3xl" />
            <span className="relative flex size-12 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
              <GraduationCap aria-hidden="true" className="size-5" />
            </span>
            <p className="relative mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Our vision
            </p>
            <h2 className="relative mt-3 text-2xl font-semibold tracking-tight text-foreground">
              Empower students to take control of their education
            </h2>
            <p className="relative mt-4 text-sm leading-7 text-secondary sm:text-base">
              Build a better digital learning experience that gives every student
              a clearer path to understanding and progress.
            </p>
          </article>
        </div>
      </section>

      <section
        aria-labelledby="cta-heading"
        className="px-page py-20 sm:py-24"
      >
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-border-strong bg-gradient-to-br from-primary/15 via-card to-accent/10 px-6 py-14 text-center shadow-floating sm:px-12 sm:py-16">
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
              Ready to Study Smarter?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-secondary">
              Bring your materials, planning and AI-powered study support into one
              focused learning experience.
            </p>
            <LandingStartButton className="mt-8">
              Start Learning
              <ArrowRight aria-hidden="true" className="size-4" />
            </LandingStartButton>
          </div>
        </div>
      </section>
    </>
  );
}
