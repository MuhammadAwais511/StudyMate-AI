"use server";

import {
  STUDY_MATERIAL_BUCKET,
  STUDY_MATERIAL_CLASSES,
  STUDY_MATERIAL_URL_TTL_SECONDS,
} from "@/config/study-materials";
import type {
  StudyMaterialSignedUrlResult,
  StudyMaterialsFilters,
  StudyMaterialsPage,
} from "@/types/study-materials";
import { requireAuthenticatedUser } from "@/utils/supabase/authenticated-user";
import { createSupabaseServerClient } from "@/utils/supabase/server";
import { searchStudyMaterials } from "@/utils/supabase/study-materials";

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

function logSignedUrlFailure(
  stage: "material_lookup" | "storage_signing",
  code: string | undefined,
) {
  console.error("[study-materials] PDF signed URL failed", {
    stage,
    code: code ?? "unknown",
  });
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

function parseFilters(input: unknown): StudyMaterialsFilters {
  const values = asRecord(input);
  const rawClassLevel = values.classLevel;
  const validClassLevels: readonly number[] = STUDY_MATERIAL_CLASSES;
  const classLevel =
    typeof rawClassLevel === "number" &&
    validClassLevels.includes(rawClassLevel)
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
    page,
  };
}

export async function searchStudyMaterialsAction(
  input: unknown,
): Promise<StudyMaterialsPage> {
  await requireAuthenticatedUser();
  return searchStudyMaterials(parseFilters(input));
}

export async function createStudyMaterialSignedUrlAction(
  materialId: unknown,
  disposition: unknown,
): Promise<StudyMaterialSignedUrlResult> {
  await requireAuthenticatedUser();

  const materialIdIsString = typeof materialId === "string";
  const materialIdFormatValid =
    materialIdIsString &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      materialId,
    );
  const dispositionValid =
    disposition === "view" || disposition === "download";

  if (!materialIdFormatValid || !dispositionValid) {
    console.error("[study-materials] Invalid signed URL request", {
      materialIdType: typeof materialId,
      materialIdLength:
        typeof materialId === "string" ? materialId.length : null,
      materialIdFormatValid,
      dispositionValid,
    });
    return {
      error: "This study material is not available.",
      fileName: null,
      url: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: material, error: materialError } = await supabase
    .from("study_materials")
    .select("file_path, file_name")
    .eq("id", materialId)
    .eq("is_published", true)
    .maybeSingle();

  if (materialError) {
    logSignedUrlFailure("material_lookup", materialError.code);
    return {
      error: "The PDF could not be opened. Please try again later.",
      fileName: null,
      url: null,
    };
  }

  if (!material) {
    console.error(
      "[study-materials] Published material lookup returned no row",
    );
    return {
      error: "This study material is not available.",
      fileName: null,
      url: null,
    };
  }

  console.info("[study-materials] Published material lookup succeeded");

  if (
    !isValidStoragePath(material.file_path) ||
    material.file_name.trim().length === 0 ||
    material.file_name.includes("/") ||
    material.file_name.includes("\\")
  ) {
    console.error("[study-materials] Invalid PDF metadata", {
      storagePathFormatValid: isValidStoragePath(material.file_path),
      fileNamePresent: material.file_name.trim().length > 0,
      fileNameIsBasename:
        !material.file_name.includes("/") &&
        !material.file_name.includes("\\"),
    });
    return {
      error: "This study material does not have a valid PDF file.",
      fileName: null,
      url: null,
    };
  }

  const { data, error } = await supabase.storage
    .from(STUDY_MATERIAL_BUCKET)
    .createSignedUrl(material.file_path, STUDY_MATERIAL_URL_TTL_SECONDS, {
      download: disposition === "download" ? material.file_name : false,
    });

  if (error) {
    logSignedUrlFailure("storage_signing", error.statusCode);
    return {
      error:
        error.statusCode === "404"
          ? "The PDF was not found at its saved Storage path or is not accessible. Verify the object path and published-file read policy."
          : "The PDF could not be opened. Please try again later.",
      fileName: null,
      url: null,
    };
  }

  console.info("[study-materials] Signed URL created successfully", {
    disposition,
  });
  return {
    error: null,
    fileName: material.file_name,
    url: data.signedUrl,
  };
}
