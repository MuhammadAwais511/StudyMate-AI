import type { Metadata } from "next";
import { Suspense } from "react";

import { StudyPlanner } from "@/components/study-planner/study-planner";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";

export const metadata: Metadata = {
  title: "My Study Planner | StudyMate AI",
  description: "Plan smarter, stay consistent, and achieve your academic goals.",
};

export default function StudyPlannerPage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading study planner" />}
    >
      <AuthenticatedStudyPlanner />
    </Suspense>
  );
}

async function AuthenticatedStudyPlanner() {
  const user = await requireAuthenticatedUser();
  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <StudyPlanner />
    </DashboardShell>
  );
}
