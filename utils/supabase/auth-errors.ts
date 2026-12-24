import type { AuthError } from "@supabase/supabase-js";

export type AuthOperation =
  | "sign-in"
  | "sign-up"
  | "sign-out"
  | "update-profile";

export function isUnauthenticatedAuthError(error: AuthError) {
  return (
    error.name === "AuthSessionMissingError" ||
    error.name === "AuthInvalidJwtError" ||
    [
      "bad_jwt",
      "invalid_refresh_token",
      "refresh_token_already_used",
      "refresh_token_not_found",
      "session_expired",
      "session_not_found",
      "user_banned",
      "user_not_found",
    ].includes(error.code ?? "")
  );
}

export function getSupabaseAuthErrorMessage(
  error: AuthError,
  operation: AuthOperation,
) {
  const message = error.message.toLowerCase();

  if (operation === "sign-up") {
    if (
      error.code === "user_already_exists" ||
      message.includes("already registered") ||
      message.includes("already exists")
    ) {
      return "An account with this email already exists. Try logging in instead.";
    }
    if (error.code === "weak_password" || message.includes("weak password")) {
      return "Choose a stronger password and try again.";
    }
    if (error.status === 429 || error.code?.includes("rate_limit")) {
      return "Too many signup attempts. Please wait a moment and try again.";
    }
    return "We couldn't create your account. Check your details and try again.";
  }

  if (operation === "sign-in") {
    if (error.code === "email_not_confirmed") {
      return "Please confirm your email address before logging in.";
    }
    if (
      error.code === "invalid_credentials" ||
      message.includes("invalid login credentials")
    ) {
      return "Email or password is incorrect.";
    }
    if (error.status === 429 || error.code?.includes("rate_limit")) {
      return "Too many login attempts. Please wait a moment and try again.";
    }
    return "We couldn't log you in. Please try again.";
  }

  if (operation === "sign-out") {
    if (error.status === 429 || error.code?.includes("rate_limit")) {
      return "Too many requests. Please wait a moment and try again.";
    }
    return "We couldn't log you out. Please try again.";
  }

  return "We couldn't update your profile. Please try again.";
}

export function getAuthClientFailureMessage(
  error: unknown,
  operation: AuthOperation,
) {
  if (
    error instanceof Error &&
    error.message.startsWith("Supabase configuration is incomplete.")
  ) {
    return error.message;
  }

  if (error instanceof Error && error.name === "AuthRetryableFetchError") {
    return "Couldn't connect to the authentication service. Check your connection and try again.";
  }

  if (operation === "sign-up") {
    return "We couldn't create your account. Please try again.";
  }
  if (operation === "sign-in") {
    return "We couldn't log you in. Please try again.";
  }
  if (operation === "sign-out") {
    return "We couldn't log you out. Please try again.";
  }
  return "We couldn't update your profile. Please try again.";
}
