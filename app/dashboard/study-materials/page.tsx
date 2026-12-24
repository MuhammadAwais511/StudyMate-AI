import type { Metadata } from "next";
import { Suspense } from "react";

import { StudyMaterialsLibrary } from "@/components/study-materials/study-materials-library";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Loading } from "@/components/ui";
import { STUDY_MATERIAL_PAGE_SIZE } from "@/config/study-materials";
import { getStudentProfile } from "@/utils/supabase/profile";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { searchStudyMaterials } from "@/utils/supabase/study-materials";
import { getSavedReferenceIds } from "@/utils/supabase/my-library";

export const metadata: Metadata = {
  title: "Study Materials | StudyMate AI",
  description: "Search and study published learning materials.",
};

export default function StudyMaterialsPage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading study materials" />}
    >
      <AuthenticatedStudyMaterials />
    </Suspense>
  );
}

async function AuthenticatedStudyMaterials() {
  const user = await requireAuthenticatedUser();
  const initialPage = await searchStudyMaterials({
    search: "",
    classLevel: null,
    subject: null,
    page: 1,
  });
  const savedReferenceIds = await getSavedReferenceIds(user.id);

  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-primary">Learning library</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Study materials
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
            Find published notes and PDFs for your class and subjects.
          </p>
        </div>
        <StudyMaterialsLibrary
          initialPage={{
            ...initialPage,
            pageSize: STUDY_MATERIAL_PAGE_SIZE,
          }}
          savedReferenceIds={savedReferenceIds}
        />
      </div>
    </DashboardShell>
  );
}
