import "server-only";

import { STUDY_MATERIAL_PAGE_SIZE } from "@/config/study-materials";
import type { StudyMaterialsFilters, StudyMaterialsPage } from "@/types/study-materials";
import { createSupabaseServerClient } from "@/utils/supabase/server";

function getSearchFailureCategory(code: string, message: string): string {
  const normalizedMessage = message.toLowerCase();

  if (
    code === "42501" &&
    normalizedMessage.includes("permission denied for table study_materials")
  ) {
    return "study_materials_table_select_denied";
  }

  if (
    code === "42501" &&
    normalizedMessage.includes("permission denied for function")
  ) {
    return "search_rpc_execute_denied";
  }

  if (code === "PGRST202") {
    return "search_rpc_missing_or_arguments_mismatch";
  }

  return "search_rpc_failed";
}

export async function searchStudyMaterials(
  filters: StudyMaterialsFilters,
): Promise<StudyMaterialsPage> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("search_study_materials", {
    p_search: filters.search || null,
    p_class_level: filters.classLevel,
    p_subject: filters.subject,
    p_page: filters.page,
    p_page_size: STUDY_MATERIAL_PAGE_SIZE,
  });

  if (error) {
    console.error("[study-materials] Search RPC failed", {
      code: error.code,
      category: getSearchFailureCategory(error.code, error.message),
    });

    let query = supabase
      .from("study_materials")
      .select(
        "id,title,description,class_level,subject,chapter_name,file_name,file_size,created_at",
        { count: "exact" },
      )
      .eq("is_published", true);

    if (filters.classLevel !== null) {
      query = query.eq("class_level", filters.classLevel);
    }
    if (filters.subject) {
      query = query.eq("subject", filters.subject);
    }
    const search = filters.search.trim();
    if (search) {
      query = query.or(
        `title.ilike.%${search}%,subject.ilike.%${search}%,chapter_name.ilike.%${search}%,description.ilike.%${search}%`,
      );
    }

    const from = (filters.page - 1) * STUDY_MATERIAL_PAGE_SIZE;
    const to = from + STUDY_MATERIAL_PAGE_SIZE - 1;
    const fallback = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, to);

    if (!fallback.error) {
      return {
        error: null,
        items: (fallback.data ?? []).map((material) => ({
          id: material.id,
          title: material.title,
          description: material.description,
          classLevel: material.class_level,
          subject: material.subject,
          chapterName: material.chapter_name,
          fileName: material.file_name,
          fileSize: Number(material.file_size),
          createdAt: material.created_at,
        })),
        page: filters.page,
        pageSize: STUDY_MATERIAL_PAGE_SIZE,
        totalCount: fallback.count ?? 0,
      };
    }

    console.error("[study-materials] Direct table fallback failed", {
      code: fallback.error.code,
      message: fallback.error.message,
    });
    return {
      error: "Study materials could not be loaded. Please try again.",
      items: [],
      page: filters.page,
      pageSize: STUDY_MATERIAL_PAGE_SIZE,
      totalCount: 0,
    };
  }

  return {
    error: null,
    items: (data ?? []).map((material) => ({
      id: material.id,
      title: material.title,
      description: material.description,
      classLevel: material.class_level,
      subject: material.subject,
      chapterName: material.chapter_name,
      fileName: material.file_name,
      fileSize: Number(material.file_size),
      createdAt: material.created_at,
    })),
    page: filters.page,
    pageSize: STUDY_MATERIAL_PAGE_SIZE,
    totalCount: Number(data?.[0]?.total_count ?? 0),
  };
}
