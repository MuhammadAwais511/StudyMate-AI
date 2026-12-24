import "server-only";

import { PAST_PAPER_PAGE_SIZE } from "@/config/past-papers";
import type {
  PastPaperFilterOptions,
  PastPapersFilters,
  PastPapersPage,
} from "@/types/past-papers";
import { createSupabaseServerClient } from "@/utils/supabase/server";

export async function searchPastPapers(
  filters: PastPapersFilters,
): Promise<PastPapersPage> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("search_past_papers", {
    p_search: filters.search || null,
    p_class_level: filters.classLevel,
    p_subject: filters.subject,
    p_board: filters.board,
    p_exam_year: filters.examYear,
    p_page: filters.page,
    p_page_size: PAST_PAPER_PAGE_SIZE,
  });

  if (error) {
    console.error("[past-papers] Search RPC failed", {
      code: error.code,
      message: error.message,
    });
    return {
      error: "Past papers could not be loaded. Please try again.",
      items: [],
      page: filters.page,
      pageSize: PAST_PAPER_PAGE_SIZE,
      totalCount: 0,
    };
  }

  return {
    error: null,
    items: (data ?? []).map((paper) => ({
      id: paper.id,
      title: paper.title,
      description: paper.description,
      classLevel: paper.class_level,
      subject: paper.subject,
      board: paper.board,
      examYear: paper.exam_year,
      fileName: paper.file_name,
      fileSize:
        paper.file_size === null ? null : Number(paper.file_size),
      createdAt: paper.created_at,
    })),
    page: filters.page,
    pageSize: PAST_PAPER_PAGE_SIZE,
    totalCount: Number(data?.[0]?.total_count ?? 0),
  };
}

export async function getPastPaperFilterOptions(): Promise<
  PastPaperFilterOptions
> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("past_papers")
    .select("board, exam_year")
    .eq("is_published", true);

  if (error) {
    console.error("[past-papers] Filter options query failed", {
      code: error.code,
      message: error.message,
    });
    return { boards: [], years: [] };
  }

  return {
    boards: [...new Set((data ?? []).map((paper) => paper.board))]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
    years: [...new Set((data ?? []).map((paper) => paper.exam_year))]
      .filter((year) => Number.isFinite(year))
      .sort((a, b) => b - a),
  };
}

export async function getPublishedPastPapersCount(): Promise<number> {
  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("past_papers")
    .select("id", { count: "exact", head: true })
    .eq("is_published", true);

  if (error) {
    console.error("[past-papers] Published count failed", {
      code: error.code,
      message: error.message,
    });
    return 0;
  }

  return count ?? 0;
}
