import { forwardRef, useId, type TextareaHTMLAttributes } from "react";

import { cn } from "@/utils/cn";
import {
  fieldControlStyles,
  fieldLabelStyles,
  fieldSupportingTextStyles,
} from "./field-styles";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  helperText?: string;
  label?: string;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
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
    const textareaId = id ?? generatedId;
    const descriptionId = `${textareaId}-description`;
    const description = error || helperText;
    const describedBy = [ariaDescribedBy, description ? descriptionId : null]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={cn("flex w-full flex-col gap-1.5", wrapperClassName)}>
        {label ? (
          <label className={fieldLabelStyles} htmlFor={textareaId}>
            {label}
          </label>
        ) : null}
        <textarea
          aria-describedby={describedBy || undefined}
          aria-invalid={error ? true : ariaInvalid}
          className={cn(fieldControlStyles, "min-h-28 resize-y", className)}
          id={textareaId}
          ref={ref}
          {...props}
        />
        {description ? (
          <p
            className={cn(fieldSupportingTextStyles, error && "text-danger")}
            id={descriptionId}
          >
            {description}
          </p>
        ) : null}
      </div>
    );
  },
);
