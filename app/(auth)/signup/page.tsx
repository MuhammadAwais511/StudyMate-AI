import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create an account | StudyMate AI",
  description: "Create your StudyMate AI student learning account.",
};

export default function SignupPage() {
  return (
    <AuthShell
      description="Create an account to begin shaping your own learning space."
      eyebrow="Get started"
      title="Create your account"
    >
      <SignupForm />
    </AuthShell>
  );
}
