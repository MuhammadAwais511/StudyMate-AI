import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
} from "react";
import Link from "next/link";

import { cn } from "@/utils/cn";

const buttonVariants = {
  primary:
    "bg-primary text-white shadow-sm hover:bg-primary/90 active:bg-primary/80",
  secondary:
    "bg-card-hover text-foreground hover:bg-card-hover/80 active:bg-card",
  outline:
    "border border-border-strong bg-transparent text-foreground hover:bg-white/5 active:bg-white/10",
  google:
    "border border-border-strong bg-white text-[#3c4043] hover:bg-[#f8f9fa] hover:text-[#202124] active:bg-[#f1f3f4]",
  ghost:
    "bg-transparent text-secondary hover:bg-white/5 hover:text-foreground active:bg-white/10",
} as const;

const buttonSizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-base",
  icon: "size-10 p-0",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

type ButtonElementProps = ButtonStyleProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "size"> & {
    href?: never;
  };

type ButtonLinkProps = ButtonStyleProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "href"> & {
    href: string;
  };

export type ButtonProps = ButtonElementProps | ButtonLinkProps;

function getButtonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string,
) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium no-underline transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

export function Button(props: ButtonProps) {
  if ("href" in props && typeof props.href === "string") {
    const {
      className,
      href,
      size = "md",
      variant = "primary",
      ...linkProps
    } = props;

    return (
      <Link
        className={getButtonClassName(variant, size, className)}
        href={href}
        {...linkProps}
      />
    );
  }

  const {
    className,
    size = "md",
    type = "button",
    variant = "primary",
    ...buttonProps
  } = props;

  return (
    <button
      className={getButtonClassName(variant, size, className)}
      type={type}
      {...buttonProps}
    />
  );
}
