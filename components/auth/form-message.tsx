import { CircleAlert, CircleCheck, Info } from "lucide-react";

import { cn } from "@/utils/cn";

export type FormMessageVariant = "error" | "info" | "success";

interface FormMessageProps {
  message: string;
  variant: FormMessageVariant;
}

const messageStyles: Record<FormMessageVariant, string> = {
  error: "border-danger/20 bg-danger/5 text-danger",
  info: "border-accent/20 bg-accent/5 text-blue-200",
  success: "border-success/20 bg-success/5 text-success",
};

const messageIcons = {
  error: CircleAlert,
  info: Info,
  success: CircleCheck,
};

export function FormMessage({ message, variant }: FormMessageProps) {
  const Icon = messageIcons[variant];

  return (
    <div
      aria-live="polite"
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-5",
        messageStyles[variant],
      )}
      role={variant === "error" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
