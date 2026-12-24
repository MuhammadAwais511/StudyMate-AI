"use server";

import { revalidatePath } from "next/cache";

import {
  getAuthClientFailureMessage,
  getSupabaseAuthErrorMessage,
  isUnauthenticatedAuthError,
} from "@/utils/supabase/auth-errors";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export interface ProfileUpdateState {
  message: string;
  variant: "error" | "success";
}

const validClassLevels = new Set(["9", "10", "11", "12"]);

export async function updateStudentProfile(
  _previousState: ProfileUpdateState | null,
  formData: FormData,
): Promise<ProfileUpdateState> {
  const fullName = formData.get("fullName");
  const classValue = formData.get("class");
  const username = formData.get("username");

  if (
    typeof username !== "string" ||
    !/^[a-zA-Z0-9_.-]{3,30}$/.test(username.trim())
  ) {
    return {
      message: "Use 3–30 letters, numbers, dots, underscores or hyphens for your username.",
      variant: "error",
    };
  }
  if (typeof fullName !== "string" || !fullName.trim()) {
    return { message: "Enter your full name.", variant: "error" };
  }
  if (fullName.trim().length > 100) {
    return {
      message: "Your name must be 100 characters or fewer.",
      variant: "error",
    };
  }
  if (
    typeof classValue !== "string" ||
    !validClassLevels.has(classValue)
  ) {
    return { message: "Choose a valid class.", variant: "error" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error: userError } = await supabase.auth.getUser();

    if (userError && !isUnauthenticatedAuthError(userError)) {
      return {
        message: "We couldn't verify your session. Please try again.",
        variant: "error",
      };
    }
    if (!data.user) {
      return {
        message: "Your session has expired. Log in again to update your profile.",
        variant: "error",
      };
    }

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedFullName = fullName.trim();
    const { error } = await supabase.auth.updateUser({
      data: {
        ...data.user.user_metadata,
        username: normalizedUsername,
        full_name: normalizedFullName,
        class: classValue,
      },
    });

    if (error) {
      return {
        message: getSupabaseAuthErrorMessage(error, "update-profile"),
        variant: "error",
      };
    }

    const { data: syncedProfile, error: profileLookupError } = await supabase
      .from("profiles")
      .select("email, username, full_name, class_level")
      .eq("id", data.user.id)
      .maybeSingle();

    const profileIsSynced =
      !profileLookupError &&
      syncedProfile?.email === (data.user.email ?? "") &&
      syncedProfile?.username === normalizedUsername &&
      syncedProfile.full_name === normalizedFullName &&
      syncedProfile.class_level === classValue;

    if (!profileIsSynced) {
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        email: data.user.email ?? "",
        username: normalizedUsername,
        full_name: normalizedFullName,
        class_level: classValue,
        updated_at: new Date().toISOString(),
      });
      if (profileError) {
        if (profileError.code === "23505") {
          return {
            message: "That username is already taken. Choose another username.",
            variant: "error",
          };
        }
        return {
          message: "Your account was updated, but the saved profile could not be synced. Please try again.",
          variant: "error",
        };
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/profile");

    return { message: "Your profile has been updated.", variant: "success" };
  } catch (error) {
    return {
      message: getAuthClientFailureMessage(error, "update-profile"),
      variant: "error",
    };
  }
}
