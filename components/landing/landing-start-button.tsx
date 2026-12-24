"use client";

import type { MouseEvent, ReactNode } from "react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui";
import { cn } from "@/utils/cn";

interface LandingStartButtonProps {
  children: ReactNode;
  className?: string;
}

export function LandingStartButton({
  children,
  className,
}: LandingStartButtonProps) {
  const { status, user } = useAuth();
  const isLoading = status === "loading";

  return (
    <Button
      aria-busy={isLoading}
      aria-disabled={isLoading}
      className={cn(className, isLoading && "cursor-wait opacity-70")}
      href={status === "ready" && user ? "/dashboard" : "/signup"}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        if (isLoading) {
          event.preventDefault();
        }
      }}
      size="lg"
    >
      {children}
    </Button>
  );
}
