"use client";

import { useRef, useState } from "react";

import { Button } from "@/components/ui";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import {
  getAuthClientFailureMessage,
  getSupabaseAuthErrorMessage,
} from "@/utils/supabase/auth-errors";

interface GoogleAuthButtonProps {
  onError: (message: string) => void;
}

export function GoogleAuthButton({ onError }: GoogleAuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const signInInProgress = useRef(false);

  async function handleGoogleSignIn() {
    if (signInInProgress.current) {
      return;
    }

    signInInProgress.current = true;
    setIsLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: new URL("/auth/callback", window.location.origin).toString(),
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });

      if (error) {
        const message = error.message.toLowerCase();
        if (
          message.includes("provider is not enabled") ||
          message.includes("provider not enabled")
        ) {
          onError(
            "Google sign-in is not enabled. Contact the administrator or try email sign-in.",
          );
        } else if (
          message.includes("invalid client") ||
          message.includes("oauth") ||
          message.includes("configuration")
        ) {
          onError(
            "Google sign-in is not configured correctly. Please try again later or use email sign-in.",
          );
        } else {
          onError(getSupabaseAuthErrorMessage(error, "sign-in"));
        }
        signInInProgress.current = false;
        setIsLoading(false);
      }
    } catch (error) {
      onError(getAuthClientFailureMessage(error, "sign-in"));
      signInInProgress.current = false;
      setIsLoading(false);
    }
  }

  return (
    <Button
      className="w-full"
      disabled={isLoading}
      onClick={handleGoogleSignIn}
      size="lg"
      type="button"
      variant="google"
    >
      <svg
        aria-hidden="true"
        height="18"
        viewBox="0 0 18 18"
        width="18"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17.64 9.2c0-.64-.06-1.26-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.71-1.57 2.68-3.88 2.68-6.62Z"
          fill="#4285F4"
        />
        <path
          d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18Z"
          fill="#34A853"
        />
        <path
          d="M3.96 10.71V8.38H.96a9 9 0 0 0 0 8.24l3-2.33Z"
          fill="#FBBC05"
        />
        <path
          d="M9 3.58c1.32 0 2.5.45 3.44 1.34l2.58-2.58A8.65 8.65 0 0 0 9 0 9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58Z"
          fill="#EA4335"
        />
      </svg>
      {isLoading ? "Connecting to Google..." : "Continue with Google"}
    </Button>
  );
}
