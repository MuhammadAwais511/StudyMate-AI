"use server";

import {
  PAST_PAPER_BUCKET,
  PAST_PAPER_CLASSES,
  PAST_PAPER_URL_TTL_SECONDS,
} from "@/config/past-papers";
import type {
  PastPaperSignedUrlResult,
  PastPapersFilters,
  PastPapersPage,
} from "@/types/past-papers";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { searchPastPapers } from "@/utils/supabase/past-papers";
import { createSupabaseServerClient } from "@/utils/supabase/server";

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function parseFilters(input: unknown): PastPapersFilters {
  const values = asRecord(input);
  const rawClassLevel = values.classLevel;
  const classLevel =
    typeof rawClassLevel === "number" &&
    PAST_PAPER_CLASSES.includes(
      rawClassLevel as (typeof PAST_PAPER_CLASSES)[number],
    )
      ? rawClassLevel
      : null;
  const page =
    typeof values.page === "number" &&
    Number.isSafeInteger(values.page) &&
    values.page > 0
      ? Math.min(values.page, 100000)
      : 1;

  return {
    search:
      typeof values.search === "string" ? values.search.trim().slice(0, 120) : "",
    classLevel,
    subject:
      typeof values.subject === "string" &&
      values.subject.trim().length > 0 &&
      values.subject.trim().length <= 80
        ? values.subject.trim()
        : null,
    board:
      typeof values.board === "string" &&
      values.board.trim().length > 0 &&
      values.board.trim().length <= 80
        ? values.board.trim()
        : null,
    examYear:
      typeof values.examYear === "number" &&
      Number.isSafeInteger(values.examYear) &&
      values.examYear >= 1900 &&
      values.examYear <= 2100
        ? values.examYear
        : null,
    page,
  };
}

export async function searchPastPapersAction(
  input: unknown,
): Promise<PastPapersPage> {
  await requireAuthenticatedUser();
  return searchPastPapers(parseFilters(input));
}

function isValidStoragePath(path: string): boolean {
  return (
    path.length > 0 &&
    !path.startsWith("/") &&
    !path.includes("\\") &&
    path
      .split("/")
      .every(
        (segment) =>
          segment.length > 0 && segment !== "." && segment !== "..",
      )
  );
}

export async function createPastPaperSignedUrlAction(
  paperId: unknown,
  disposition: unknown,
): Promise<PastPaperSignedUrlResult> {
  await requireAuthenticatedUser();

  if (
    typeof paperId !== "number" ||
    !Number.isSafeInteger(paperId) ||
    (disposition !== "view" && disposition !== "download")
  ) {
    return {
      error: "This past paper is not available.",
      fileName: null,
      url: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: paper, error } = await supabase
    .from("past_papers")
    .select("file_path, file_name")
    .eq("id", paperId)
    .eq("is_published", true)
    .maybeSingle();

  if (error) {
    console.error("[past-papers] Paper lookup failed", {
      code: error.code,
    });
    return {
      error: "The PDF could not be opened. Please try again later.",
      fileName: null,
      url: null,
    };
  }

  if (!paper) {
    return {
      error: "This past paper is not available.",
      fileName: null,
      url: null,
    };
  }

  if (
    !isValidStoragePath(paper.file_path) ||
    paper.file_name.trim().length === 0 ||
    paper.file_name.includes("/") ||
    paper.file_name.includes("\\")
  ) {
    return {
      error: "This past paper does not have a valid PDF file.",
      fileName: null,
      url: null,
    };
  }

  const signed = await supabase.storage
    .from(PAST_PAPER_BUCKET)
    .createSignedUrl(paper.file_path, PAST_PAPER_URL_TTL_SECONDS, {
      download: disposition === "download" ? paper.file_name : false,
    });

  if (signed.error) {
    console.error("[past-papers] Signed URL failed", {
      statusCode: signed.error.statusCode,
    });
    return {
      error: "The PDF could not be opened. Please try again later.",
      fileName: null,
      url: null,
    };
  }

  return {
    error: null,
    fileName: paper.file_name,
    url: signed.data.signedUrl,
  };
}
