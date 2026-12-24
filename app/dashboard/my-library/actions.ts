"use server";

import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { createSupabaseServerClient } from "@/utils/supabase/server";
import type { SavedResourceType } from "@/types/my-library";

export interface LibraryMutationResult {
  error: string | null;
  isSaved?: boolean;
  isFavorite?: boolean;
}

function parseReference(value: unknown): { type: SavedResourceType; id: string } | null {
  if (typeof value !== "object" || value === null) return null;
  const reference = value as Record<string, unknown>;
  const rawId = reference.id;
  const id =
    typeof rawId === "string"
      ? rawId.trim()
      : typeof rawId === "number" && Number.isFinite(rawId)
        ? String(rawId)
        : "";
  if (
    (reference.type !== "study_material" && reference.type !== "past_paper") ||
    id.length === 0 ||
    id.length > 100
  ) return null;
  return { type: reference.type, id };
}

export async function saveLibraryResourceAction(input: unknown): Promise<LibraryMutationResult> {
  const user = await requireAuthenticatedUser();
  const reference = parseReference(input);
  if (!reference) return { error: "Invalid resource reference." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("saved_resources").upsert(
    {
      user_id: user.id,
      resource_type: reference.type,
      resource_id: reference.id,
    },
    { onConflict: "user_id,resource_type,resource_id", ignoreDuplicates: true },
  );

  if (error) {
    console.error("[my-library] Save failed", { code: error.code, message: error.message });
    return { error: "This resource could not be saved. It may be unavailable." };
  }
  return { error: null, isSaved: true };
}

export async function removeLibraryResourceAction(input: unknown): Promise<LibraryMutationResult> {
  const user = await requireAuthenticatedUser();
  const reference = parseReference(input);
  if (!reference) return { error: "Invalid resource reference." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("saved_resources")
    .delete()
    .eq("user_id", user.id)
    .eq("resource_type", reference.type)
    .eq("resource_id", reference.id);

  if (error) {
    console.error("[my-library] Remove failed", { code: error.code, message: error.message });
    return { error: "The saved resource could not be removed." };
  }
  return { error: null, isSaved: false };
}

export async function toggleLibraryFavoriteAction(input: unknown): Promise<LibraryMutationResult> {
  const user = await requireAuthenticatedUser();
  const reference = parseReference(input);
  if (typeof input !== "object" || input === null) return { error: "Invalid resource reference." };
  const favorite = (input as Record<string, unknown>).favorite;
  if (!reference || typeof favorite !== "boolean") return { error: "Invalid resource reference." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("saved_resources")
    .update({ is_favorite: favorite })
    .eq("user_id", user.id)
    .eq("resource_type", reference.type)
    .eq("resource_id", reference.id)
    .select("is_favorite")
    .maybeSingle();

  if (error) {
    console.error("[my-library] Favorite toggle failed", { code: error.code, message: error.message });
    return { error: "Favorite status could not be changed." };
  }
  if (!data) return { error: "Save this resource before changing its favorite status." };
  return { error: null, isFavorite: data.is_favorite };
}
