import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password | StudyMate AI",
  description: "Request help recovering access to StudyMate AI.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      description="Enter your email address to continue with password recovery."
      eyebrow="Account recovery"
      title="Forgot your password?"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
