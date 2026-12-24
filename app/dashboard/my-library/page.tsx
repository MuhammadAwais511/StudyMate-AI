import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { MyLibrary } from "@/components/my-library/my-library";
import { Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";
import { getMyLibraryResources } from "@/utils/supabase/my-library";

export const metadata: Metadata = {
  title: "My Library | StudyMate AI",
  description: "Your personal collection of saved study resources.",
};

export default function MyLibraryPage() {
  return (
    <Suspense fallback={<Loading className="p-page" label="Loading My Library" />}>
      <AuthenticatedMyLibrary />
    </Suspense>
  );
}

async function AuthenticatedMyLibrary() {
  const user = await requireAuthenticatedUser();
  const result = await getMyLibraryResources(user.id);

  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <MyLibrary initialItems={result.items} initialError={result.error} />
    </DashboardShell>
  );
}
