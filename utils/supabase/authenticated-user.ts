import { io } from "next/cache";
import { redirect } from "next/navigation";

import { isUnauthenticatedAuthError } from "@/utils/supabase/auth-errors";
import { syncAuthenticatedProfile } from "@/utils/supabase/profile-sync";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export async function requireAuthenticatedUser() {
  await io();

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error && !isUnauthenticatedAuthError(error)) {
    throw error;
  }

  if (!data.user) {
    redirect("/login");
  }

  await syncAuthenticatedProfile(supabase, data.user);
  return data.user;
}
