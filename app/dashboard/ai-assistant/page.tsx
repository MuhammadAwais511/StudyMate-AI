import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { AiAssistant } from "@/components/ai-assistant/ai-assistant";
import { Loading } from "@/components/ui";
import { getStudentProfile } from "@/utils/supabase/profile";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";

export const metadata: Metadata = {
  title: "AI Assistant | StudyMate AI",
  description: "Ask StudyMate AI for explanations, problem help, and study plans.",
};

export default function AiAssistantPage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading AI assistant" />}
    >
      <AuthenticatedAiAssistant />
    </Suspense>
  );
}

async function AuthenticatedAiAssistant() {
  const user = await requireAuthenticatedUser();

  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <AiAssistant userId={user.id} />
    </DashboardShell>
  );
}
