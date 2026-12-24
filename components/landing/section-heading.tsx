import { cn } from "@/utils/cn";

export interface SectionHeadingProps {
  align?: "left" | "center";
  description?: string;
  eyebrow: string;
  id: string;
  title: string;
}

export function SectionHeading({
  align = "center",
  description,
  eyebrow,
  id,
  title,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-3 sm:mb-12",
        align === "center" && "mx-auto max-w-2xl items-center text-center",
        align === "left" && "max-w-2xl",
      )}
    >
      <p className="text-sm font-semibold tracking-wide text-primary">
        {eyebrow}
      </p>
      <h2
        className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
        id={id}
      >
        {title}
      </h2>
      {description ? (
        <p className="text-base leading-7 text-secondary sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
