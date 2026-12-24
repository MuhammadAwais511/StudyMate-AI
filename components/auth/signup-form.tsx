"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { Button, Input } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import {
  getAuthClientFailureMessage,
  getSupabaseAuthErrorMessage,
} from "@/utils/supabase/auth-errors";
import { syncAuthenticatedProfile } from "@/utils/supabase/profile-sync";
import { FormMessage } from "./form-message";
import { GoogleAuthButton } from "./google-auth-button";
import { PasswordField } from "./password-field";
import { PasswordStrength } from "./password-strength";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface SignupFields {
  username: string;
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  classLevel: string;
  acceptedTerms: boolean;
}

const initialFields: SignupFields = {
  username: "",
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  classLevel: "",
  acceptedTerms: false,
};

const selectStyles =
  "w-full rounded-md border border-border bg-background-secondary px-3 py-2 text-sm text-foreground shadow-sm transition-[border-color,box-shadow] duration-200 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none";

export function SignupForm() {
  const [fields, setFields] = useState(initialFields);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    variant: "error" | "success";
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const router = useRouter();

  const showError = (field: string) => submitted || Boolean(touched[field]);
  const usernameError =
    showError("username") && !fields.username.trim()
      ? "Enter a username."
      : showError("username") && !/^[a-zA-Z0-9_.-]{3,30}$/.test(fields.username.trim())
        ? "Use 3–30 letters, numbers, dots, underscores or hyphens."
        : undefined;
  const fullNameError =
    showError("fullName") && !fields.fullName.trim()
      ? "Enter your full name."
      : undefined;
  const emailError =
    showError("email") && !fields.email.trim()
      ? "Enter your email address."
      : showError("email") && !emailPattern.test(fields.email.trim())
        ? "Enter a valid email address."
        : undefined;
  const passwordError =
    showError("password") && !fields.password
      ? "Create a password."
      : showError("password") && fields.password.length < 8
        ? "Use at least 8 characters."
        : undefined;
  const confirmPasswordError =
    showError("confirmPassword") && !fields.confirmPassword
      ? "Confirm your password."
      : showError("confirmPassword") &&
          fields.confirmPassword !== fields.password
        ? "Your passwords do not match."
        : undefined;
  const classLevelError =
    showError("classLevel") && !fields.classLevel
      ? "Choose your class."
      : undefined;
  const termsError =
    showError("acceptedTerms") && !fields.acceptedTerms
      ? "You must agree to continue."
      : undefined;
  const isValid =
    /^[a-zA-Z0-9_.-]{3,30}$/.test(fields.username.trim()) &&
    fields.fullName.trim().length > 0 &&
    emailPattern.test(fields.email.trim()) &&
    fields.password.length >= 8 &&
    fields.confirmPassword === fields.password &&
    fields.classLevel.length > 0 &&
    fields.acceptedTerms;

  function updateField<K extends keyof SignupFields>(
    field: K,
    value: SignupFields[K],
  ) {
    setFields((current) => ({ ...current, [field]: value }));
    setNotice(null);
  }

  function markTouched(field: keyof SignupFields) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setNotice(null);

    if (!isValid || submissionInProgress.current) {
      return;
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: fields.email.trim(),
        password: fields.password,
        options: {
          data: {
            username: fields.username.trim().toLowerCase(),
            full_name: fields.fullName.trim(),
            class: fields.classLevel,
          },
          emailRedirectTo: new URL(
            "/auth/callback",
            window.location.origin,
          ).toString(),
        },
      });

      if (error) {
        setNotice({
          message: getSupabaseAuthErrorMessage(error, "sign-up"),
          variant: "error",
        });
        return;
      }

      if (data.user?.identities?.length === 0) {
        setNotice({
          message:
            "An account with this email already exists. Try logging in instead.",
          variant: "error",
        });
        return;
      }

      if (data.session) {
        if (!data.user) {
          setNotice({
            message: "We couldn't establish your account. Please try logging in.",
            variant: "error",
          });
          return;
        }
        await syncAuthenticatedProfile(supabase, data.user);
        router.replace("/dashboard");
        router.refresh();
        return;
      }

      if (!data.user) {
        setNotice({
          message: "We couldn't create your account. Please try again.",
          variant: "error",
        });
        return;
      }

      setNotice({
        message:
          "Your account was created. Check your email and confirm your address before logging in.",
        variant: "success",
      });
    } catch (error) {
      setNotice({
        message: getAuthClientFailureMessage(error, "sign-up"),
        variant: "error",
      });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  function handleTextChange(
    field: "username" | "fullName" | "email" | "password" | "confirmPassword",
    event: ChangeEvent<HTMLInputElement>,
  ) {
    updateField(field, event.target.value);
  }

  return (
    <form
      aria-busy={isSubmitting}
      className="space-y-4"
      noValidate
      onSubmit={handleSubmit}
    >
      {notice ? (
        <FormMessage message={notice.message} variant={notice.variant} />
      ) : null}
      <GoogleAuthButton
        onError={(message) =>
          setNotice({
            message,
            variant: "error",
          })
        }
      />
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase text-secondary">
          OR CONTINUE WITH EMAIL
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Input
        autoComplete="username"
        error={usernameError}
        label="Username"
        name="username"
        onBlur={() => markTouched("username")}
        onChange={(event) => handleTextChange("username", event)}
        placeholder="Choose a username"
        required
        value={fields.username}
      />
      <Input
        autoComplete="name"
        error={fullNameError}
        label="Full name"
        name="fullName"
        onBlur={() => markTouched("fullName")}
        onChange={(event) => handleTextChange("fullName", event)}
        placeholder="Your full name"
        required
        value={fields.fullName}
      />
      <Input
        autoComplete="email"
        error={emailError}
        label="Email address"
        name="email"
        onBlur={() => markTouched("email")}
        onChange={(event) => handleTextChange("email", event)}
        placeholder="you@example.com"
        required
        type="email"
        value={fields.email}
      />
      <div>
        <PasswordField
          autoComplete="new-password"
          error={passwordError}
          label="Password"
          name="password"
          onBlur={() => markTouched("password")}
          onChange={(event) => handleTextChange("password", event)}
          required
          value={fields.password}
        />
        <PasswordStrength password={fields.password} />
      </div>
      <PasswordField
        autoComplete="new-password"
        error={confirmPasswordError}
        label="Confirm password"
        name="confirmPassword"
        onBlur={() => markTouched("confirmPassword")}
        onChange={(event) => handleTextChange("confirmPassword", event)}
        required
        value={fields.confirmPassword}
      />

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground" htmlFor="class-level">
          Class
        </label>
        <select
          aria-describedby={classLevelError ? "class-level-error" : undefined}
          aria-invalid={classLevelError ? true : undefined}
          className={selectStyles}
          id="class-level"
          name="classLevel"
          onBlur={() => markTouched("classLevel")}
          onChange={(event) => updateField("classLevel", event.target.value)}
          required
          value={fields.classLevel}
        >
          <option className="bg-background-secondary" value="">
            Select your class
          </option>
          <option className="bg-background-secondary" value="9">
            Class 9
          </option>
          <option className="bg-background-secondary" value="10">
            Class 10
          </option>
          <option className="bg-background-secondary" value="11">
            Class 11
          </option>
          <option className="bg-background-secondary" value="12">
            Class 12
          </option>
        </select>
        {classLevelError ? (
          <p className="text-xs leading-5 text-danger" id="class-level-error">
            {classLevelError}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="inline-flex cursor-pointer items-start gap-2.5 text-sm leading-5 text-secondary"
          htmlFor="accept-terms"
        >
          <input
            aria-describedby={termsError ? "terms-error" : undefined}
            aria-invalid={termsError ? true : undefined}
            checked={fields.acceptedTerms}
            className="mt-0.5 size-4 shrink-0 rounded border-border-strong bg-background-secondary accent-primary focus-visible:ring-2 focus-visible:ring-primary"
            id="accept-terms"
            onBlur={() => markTouched("acceptedTerms")}
            onChange={(event) =>
              updateField("acceptedTerms", event.target.checked)
            }
            required
            type="checkbox"
          />
          <span>I agree to the terms and conditions.</span>
        </label>
        {termsError ? (
          <p className="mt-1 text-xs leading-5 text-danger" id="terms-error">
            {termsError}
          </p>
        ) : null}
      </div>

      <Button
        className="w-full"
        disabled={!isValid || isSubmitting}
        size="lg"
        type="submit"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-secondary">
        Already have an account?{" "}
        <Link
          className="font-medium text-primary transition-colors hover:text-violet-300"
          href="/login"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
