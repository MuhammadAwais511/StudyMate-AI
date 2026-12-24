"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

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

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface LoginFormProps {
  callbackFailed?: boolean;
  confirmationFailed?: boolean;
  oauthFailed?: boolean;
  oauthCanceled?: boolean;
  oauthProviderDisabled?: boolean;
  oauthConfigurationFailed?: boolean;
}

export function LoginForm({
  callbackFailed = false,
  confirmationFailed = false,
  oauthFailed = false,
  oauthCanceled = false,
  oauthProviderDisabled = false,
  oauthConfigurationFailed = false,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    variant: "error" | "success";
  } | null>(
    oauthCanceled
      ? {
        message:
          "Google sign-in was cancelled. You can try again whenever you're ready.",
        variant: "error",
        }
      : oauthProviderDisabled
        ? {
          message:
            "Google sign-in is not enabled for this project. Please use email sign-in or contact the administrator.",
          variant: "error",
        }
        : oauthConfigurationFailed
        ? {
            message:
              "Google sign-in is not configured correctly. Please try again later or use email sign-in.",
            variant: "error",
          }
      : oauthFailed
      ? {
          message:
          "Google sign-in could not complete. Please try again or use email sign-in.",
          variant: "error",
        }
      : callbackFailed
        ? {
            message:
              "The sign-in callback was missing its authorization code. Start Google sign-in again and verify the callback configuration.",
            variant: "error",
          }
        : confirmationFailed
      ? {
          message:
            "That email confirmation link is invalid or expired. Please try signing in or create a new account.",
          variant: "error",
        }
      : null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const router = useRouter();

  const emailError =
    submitted || touched.email
      ? !email.trim()
        ? "Enter your email address."
        : !emailPattern.test(email.trim())
          ? "Enter a valid email address."
          : undefined
      : undefined;
  const passwordError =
    (submitted || touched.password) && !password
      ? "Enter your password."
      : undefined;
  const isValid =
    emailPattern.test(email.trim()) && password.trim().length > 0;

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
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setNotice({
          message: getSupabaseAuthErrorMessage(error, "sign-in"),
          variant: "error",
        });
        return;
      }

      if (!data.session) {
        setNotice({
          message:
            "We couldn't establish your session. Please try logging in again.",
          variant: "error",
        });
        return;
      }

      await syncAuthenticatedProfile(supabase, data.user);
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setNotice({
        message: getAuthClientFailureMessage(error, "sign-in"),
        variant: "error",
      });
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form
      aria-busy={isSubmitting}
      className="space-y-5"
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
        autoComplete="email"
        error={emailError}
        helperText="Use the email address associated with your account."
        label="Email address"
        name="email"
        onBlur={() => setTouched((current) => ({ ...current, email: true }))}
        onChange={(event) => {
          setEmail(event.target.value);
          setNotice(null);
        }}
        placeholder="you@example.com"
        required
        type="email"
        value={email}
      />
      <PasswordField
        autoComplete="current-password"
        error={passwordError}
        label="Password"
        name="password"
        onBlur={() =>
          setTouched((current) => ({ ...current, password: true }))
        }
        onChange={(event) => {
          setPassword(event.target.value);
          setNotice(null);
        }}
        placeholder="Enter your password"
        required
        value={password}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-secondary">
          Your session stays active after refresh.
        </p>
        <Link
          className="text-sm font-medium text-primary transition-colors hover:text-violet-300"
          href="/forgot-password"
        >
          Forgot password?
        </Link>
      </div>

      <Button
        className="w-full"
        disabled={!isValid || isSubmitting}
        size="lg"
        type="submit"
      >
        {isSubmitting ? "Logging in..." : "Log in"}
      </Button>

      <p className="text-center text-sm text-secondary">
        New to StudyMate AI?{" "}
        <Link
          className="font-medium text-primary transition-colors hover:text-violet-300"
          href="/signup"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
