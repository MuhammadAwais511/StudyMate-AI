"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { Button, Input, type InputProps } from "@/components/ui";
import { cn } from "@/utils/cn";

type PasswordFieldProps = Omit<InputProps, "type">;

export function PasswordField(props: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        autoComplete="current-password"
        {...props}
        className={cn("pr-12", props.className)}
        type={isVisible ? "text" : "password"}
      />
      <Button
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        className="absolute right-1.5 top-[1.875rem] !size-9 !p-0"
        onClick={() => setIsVisible((visible) => !visible)}
        size="icon"
        type="button"
        variant="ghost"
      >
        {isVisible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </Button>
    </div>
  );
}
