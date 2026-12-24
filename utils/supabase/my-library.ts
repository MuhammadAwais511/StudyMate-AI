import "server-only";

import { createSupabaseServerClient } from "@/utils/supabase/server";
import type { SavedResource } from "@/types/my-library";

export async function getMyLibraryResources(
  userId: string,
): Promise<{ items: SavedResource[]; error: string | null }> {
  const supabase = await createSupabaseServerClient();
  const { data: saved, error } = await supabase
    .from("saved_resources")
    .select("id, resource_type, resource_id, is_favorite, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[my-library] Fetch failed", { code: error.code, message: error.message });
    return { items: [], error: "My Library could not be loaded. Please try again." };
  }

  const studyIds = (saved ?? [])
    .filter((item) => item.resource_type === "study_material")
    .map((item) => Number(item.resource_id))
    .filter((id) => Number.isSafeInteger(id) && id > 0);
  const paperIds = (saved ?? [])
    .filter((item) => item.resource_type === "past_paper")
    .map((item) => item.resource_id);

  const [studyResult, paperResult] = await Promise.all([
    studyIds.length
      ? supabase
          .from("study_materials")
          .select("id,title,class_level,subject,chapter_name,file_name,file_size")
          .in("id", studyIds)
          .eq("is_published", true)
      : Promise.resolve({ data: [], error: null }),
    paperIds.length
      ? supabase
          .from("past_papers")
          .select("id,title,class_level,subject,board,exam_year,file_name,file_size")
          .in("id", paperIds.map((id) => Number(id)).filter(Number.isFinite))
          .eq("is_published", true)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (studyResult.error || paperResult.error) {
    return { items: [], error: "Saved resources could not be loaded. Please try again." };
  }

  const items: SavedResource[] = [];
  for (const savedItem of saved ?? []) {
    if (savedItem.resource_type === "study_material") {
      const resource = studyResult.data?.find(
        (item) => String(item.id) === savedItem.resource_id,
      );
      if (!resource) continue;
      items.push({
        id: savedItem.id,
        resourceType: "study_material",
        resourceId: savedItem.resource_id,
        isFavorite: savedItem.is_favorite,
        savedAt: savedItem.created_at,
        title: resource.title,
        classLevel: resource.class_level,
        subject: resource.subject,
        fileName: resource.file_name,
        fileSize: resource.file_size === null ? null : Number(resource.file_size),
        chapterName: resource.chapter_name,
      });
    } else {
      const resource = paperResult.data?.find(
        (item) => String(item.id) === savedItem.resource_id,
      );
      if (!resource) continue;
      items.push({
        id: savedItem.id,
        resourceType: "past_paper",
        resourceId: savedItem.resource_id,
        isFavorite: savedItem.is_favorite,
        savedAt: savedItem.created_at,
        title: resource.title,
        classLevel: resource.class_level,
        subject: resource.subject,
        fileName: resource.file_name,
        fileSize: resource.file_size === null ? null : Number(resource.file_size),
        board: resource.board,
        examYear: resource.exam_year,
      });
    }
  }
  return { items, error: null };
}

export async function getSavedReferenceIds(userId: string) {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("saved_resources")
    .select("resource_type, resource_id")
    .eq("user_id", userId);
  return (data ?? []).map(
    (item) => `${item.resource_type}:${item.resource_id}`,
  );
}
