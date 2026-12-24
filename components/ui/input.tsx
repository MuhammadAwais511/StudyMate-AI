import { forwardRef, useId, type InputHTMLAttributes } from "react";

import { cn } from "@/utils/cn";
import {
  fieldControlStyles,
  fieldLabelStyles,
  fieldSupportingTextStyles,
} from "./field-styles";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  helperText?: string;
  label?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      className,
      error,
      helperText,
      id,
      label,
      wrapperClassName,
      ...props
    },
    ref,
  ) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const descriptionId = `${inputId}-description`;
    const description = error || helperText;
    const describedBy = [ariaDescribedBy, description ? descriptionId : null]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={cn("flex w-full flex-col gap-1.5", wrapperClassName)}>
        {label ? (
          <label className={fieldLabelStyles} htmlFor={inputId}>
            {label}
          </label>
        ) : null}
        <input
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : ariaInvalid}
          className={cn(fieldControlStyles, className)}
          id={inputId}
          ref={ref}
          {...props}
        />
        {description ? (
          <p
            className={cn(
              fieldSupportingTextStyles,
              error && "text-danger",
            )}
            id={descriptionId}
          >
            {description}
          </p>
        ) : null}
      </div>
    );
  },
);
