import type { SupabaseClient, User } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

const validClassLevels = new Set(["9", "10", "11", "12"]);

function normalizeUsername(user: User) {
  const metadataUsername =
    typeof user.user_metadata.username === "string"
      ? user.user_metadata.username.trim().toLowerCase()
      : "";

  if (/^[a-z0-9_.-]{3,30}$/.test(metadataUsername)) {
    return metadataUsername;
  }

  const emailUsername = (user.email?.split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, "")
    .slice(0, 30);

  return emailUsername.length >= 3 ? emailUsername : "student";
}

export async function syncAuthenticatedProfile(
  supabase: SupabaseClient<Database>,
  user: User,
) {
  const metadataFullName =
    typeof user.user_metadata.full_name === "string"
      ? user.user_metadata.full_name.trim()
      : "";
  const metadataClass =
    typeof user.user_metadata.class === "string"
      ? user.user_metadata.class.trim()
      : "";
  const fullName = metadataFullName || "Student";
  const classLevel = validClassLevels.has(metadataClass) ? metadataClass : "";
  const username = normalizeUsername(user);
  const email = user.email?.trim() ?? "";

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, class_level")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    const { error } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email,
        username,
        full_name: fullName,
        class_level: classLevel,
      },
      { onConflict: "id" },
    );

    return error;
  }

  const updates: {
    email: string;
    full_name?: string;
    class_level?: string;
    updated_at: string;
  } = {
    email,
    updated_at: new Date().toISOString(),
  };

  if (metadataFullName && metadataFullName !== profile.full_name) {
    updates.full_name = metadataFullName;
  }
  if (metadataClass && validClassLevels.has(metadataClass)) {
    updates.class_level = metadataClass;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", user.id);

  return error;
}
