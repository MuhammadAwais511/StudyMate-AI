import type { Metadata } from "next";
import { Suspense } from "react";

import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { SettingsWorkspace } from "@/components/dashboard/settings/settings-workspace";
import { Loading } from "@/components/ui";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { getStudentProfile } from "@/utils/supabase/profile";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export const metadata: Metadata = {
  title: "Settings | StudyMate AI",
  description: "Manage your StudyMate AI account and preferences.",
};

export default function SettingsPage() {
  return (
    <Suspense
      fallback={<Loading className="p-page" label="Loading settings" />}
    >
      <AuthenticatedSettings />
    </Suspense>
  );
}

async function AuthenticatedSettings() {
  const user = await requireAuthenticatedUser();
  const profile = getStudentProfile(user);
  const supabase = await createSupabaseServerClient();
  const [{ data: profileRow }, { data: preferences }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, username, full_name, class_level")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return (
    <DashboardShell profile={profile}>
      <SettingsWorkspace
        avatarUrl={
          typeof user.user_metadata.avatar_url === "string"
            ? user.user_metadata.avatar_url
            : typeof user.user_metadata.picture === "string"
              ? user.user_metadata.picture
              : null
        }
        email={user.email ?? ""}
        isPasswordAccount={(user.app_metadata.providers ?? []).includes("email")}
        preferences={preferences}
        profile={{
          fullName: profileRow?.full_name ?? profile.fullName,
          username: profileRow?.username ?? profile.username,
          classLevel: profileRow?.class_level ?? profile.classValue,
        }}
        userId={user.id}
      />
    </DashboardShell>
  );
}
