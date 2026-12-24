import type { Metadata } from "next";
import { Suspense } from "react";

import { PastPapersLibrary } from "@/components/past-papers/past-papers-library";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Loading } from "@/components/ui";
import { PAST_PAPER_PAGE_SIZE } from "@/config/past-papers";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import {
  getPastPaperFilterOptions,
  getPublishedPastPapersCount,
  searchPastPapers,
} from "@/utils/supabase/past-papers";
import { getStudentProfile } from "@/utils/supabase/profile";
import { getSavedReferenceIds } from "@/utils/supabase/my-library";

export const metadata: Metadata = {
  title: "Past Papers | StudyMate AI",
  description: "Search and download published examination past papers.",
};

export default function PastPapersPage() {
  return (
    <Suspense fallback={<Loading className="p-page" label="Loading past papers" />}>
      <AuthenticatedPastPapers />
    </Suspense>
  );
}

async function AuthenticatedPastPapers() {
  const user = await requireAuthenticatedUser();
  const [initialPage, filterOptions, publishedCount] = await Promise.all([
    searchPastPapers({
      search: "",
      classLevel: null,
      subject: null,
      board: null,
      examYear: null,
      page: 1,
    }),
    getPastPaperFilterOptions(),
    getPublishedPastPapersCount(),
  ]);
  const savedReferenceIds = await getSavedReferenceIds(user.id);

  return (
    <DashboardShell profile={getStudentProfile(user)}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-primary">Exam library</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Past Papers
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
            Search published examination papers by class, subject, board and year.
          </p>
        </div>
        <PastPapersLibrary
          filterOptions={filterOptions}
          initialPage={{
            ...initialPage,
            pageSize: PAST_PAPER_PAGE_SIZE,
          }}
          publishedCount={publishedCount}
          savedReferenceIds={savedReferenceIds}
        />
      </div>
    </DashboardShell>
  );
}
