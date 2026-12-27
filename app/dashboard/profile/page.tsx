import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";

export const metadata: Metadata = {
  title: "My Profile | StudyMate AI",
  description: "View and update your StudyMate AI student profile.",
};

export default function StudentProfilePage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading your profile" />}
    >
      <AuthenticatedStudentProfile />
    </Suspense>
  );
}

async function AuthenticatedStudentProfile() {
  const user = await requireAuthenticatedUser();
  const profile = getStudentProfile(user);
  const createdDate = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(profile.createdAt));

  return (
    <DashboardShell profile={profile}>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <p className="text-sm font-medium text-primary">Account</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            My profile
          </h1>
          <p className="mt-2 text-sm leading-6 text-secondary">
            Your account information and student details.
          </p>
        </div>

        <Card className="p-5 sm:p-7">
          <div className="flex items-center gap-4 border-b border-border pb-6">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-linear-to-br from-primary/30 to-accent/20 text-lg font-semibold text-foreground">
              {profile.initials}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-foreground">
                {profile.fullName}
              </h2>
              <p className="truncate text-sm text-secondary">{profile.email}</p>
            </div>
          </div>

          <dl className="grid gap-5 py-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-secondary">
                Full name
              </dt>
              <dd className="mt-1 wrap-break-word text-sm text-foreground">
                {profile.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-secondary">
                Email address
              </dt>
              <dd className="mt-1 break-all text-sm text-foreground">
                {profile.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-secondary">
                Class
              </dt>
              <dd className="mt-1 text-sm text-foreground">
                {profile.classLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-secondary">
                Account created
              </dt>
              <dd className="mt-1 text-sm text-foreground">{createdDate}</dd>
            </div>
          </dl>

          <div className="border-t border-border pt-6">
            <h2 className="mb-4 text-base font-semibold text-foreground">
              Edit student details
            </h2>
            <ProfileForm profile={profile} />
          </div>
        </Card>

        <p className="text-center text-sm text-secondary">
          <Link
            className="font-medium text-primary transition-colors hover:text-violet-300"
            href="/dashboard"
          >
            Back to dashboard
          </Link>
        </p>
      </div>
    </DashboardShell>
  );
}
