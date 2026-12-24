import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Loading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Log in | StudyMate AI",
  description: "Log in to your StudyMate AI learning space.",
};

export default function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  return (
    <AuthShell
      description="Sign in to continue building a study routine that works for you."
      eyebrow="Welcome back"
      title="Welcome back"
    >
      <Suspense fallback={<Loading label="Loading sign-in form" />}>
        <LoginFormWithSearchParams searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

async function LoginFormWithSearchParams({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const params = await searchParams;

  return (
    <LoginForm
      callbackFailed={params.error === "callback"}
      confirmationFailed={params.error === "confirmation"}
      oauthFailed={params.error === "oauth"}
      oauthCanceled={params.error === "canceled"}
      oauthProviderDisabled={params.error === "provider"}
      oauthConfigurationFailed={params.error === "configuration"}
    />
  );
}
