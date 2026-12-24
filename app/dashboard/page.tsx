import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { RealtimeDashboard } from "@/components/dashboard/realtime-dashboard";
import { UpcomingExams } from "@/components/dashboard/upcoming-exams";
import { WelcomeCard } from "@/components/dashboard/welcome-card";
import { Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";

export const metadata: Metadata = {
  title: "Dashboard | StudyMate AI",
  description: "Your StudyMate AI student dashboard.",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading your profile" />}
    >
      <AuthenticatedDashboard />
    </Suspense>
  );
}

async function AuthenticatedDashboard() {
  const user = await requireAuthenticatedUser();
  const profile = getStudentProfile(user);

  return (
    <DashboardShell profile={profile}>
      <div className="space-y-8">
        <WelcomeCard fullName={profile.fullName} />
        <RealtimeDashboard userId={user.id} />
        <QuickActions />
        <div className="grid items-start gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <RecentActivity userId={user.id} />
          <UpcomingExams />
        </div>
      </div>
    </DashboardShell>
  );
}
