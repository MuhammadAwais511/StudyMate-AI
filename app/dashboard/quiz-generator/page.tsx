import type { Metadata } from "next";
import { Suspense } from "react";

import { QuizGenerator } from "@/components/quiz-generator/quiz-generator";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";

export const metadata: Metadata = {
  title: "AI Quiz Generator | StudyMate AI",
  description: "Create personalized AI quizzes and test your knowledge.",
};

export default function QuizGeneratorPage() {
  return (
    <Suspense fallback={<Loading className="p-page" label="Loading quiz generator" />}>
      <AuthenticatedQuizGenerator />
    </Suspense>
  );
}

async function AuthenticatedQuizGenerator() {
  const user = await requireAuthenticatedUser();
  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <QuizGenerator userId={user.id} />
    </DashboardShell>
  );
}
