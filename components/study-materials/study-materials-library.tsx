"use client";

import {
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  createStudyMaterialSignedUrlAction,
  searchStudyMaterialsAction,
} from "@/app/dashboard/study-materials/actions";
import {
  removeLibraryResourceAction,
  saveLibraryResourceAction,
} from "@/app/dashboard/my-library/actions";
import {
  STUDY_MATERIAL_CLASSES,
  STUDY_MATERIAL_SUBJECTS,
} from "@/config/study-materials";
import { FormMessage } from "@/components/auth/form-message";
import { StudyMaterialCard } from "@/components/study-materials/study-material-card";
import {
  Button,
  Card,
  EmptyState,
  Input,
  Loading,
} from "@/components/ui";
import {
  fieldControlStyles,
  fieldLabelStyles,
} from "@/components/ui/field-styles";
import type {
  StudyMaterial,
  StudyMaterialsFilters,
  StudyMaterialsPage,
} from "@/types/study-materials";

interface StudyMaterialsLibraryProps {
  initialPage: StudyMaterialsPage;
  savedReferenceIds: string[];
}

function startDownload(url: string, fileName: string) {
  return fetch(url).then(async (response) => {
    if (!response.ok) {
      throw new Error(
        response.status === 401 ||
          response.status === 403 ||
          response.status === 404
          ? "The secure PDF link expired or the file is unavailable. Please try again."
          : "The PDF could not be downloaded. Please try again.",
      );
    }

    const objectUrl = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
  });
}

export function StudyMaterialsLibrary({
  initialPage,
  savedReferenceIds,
}: StudyMaterialsLibraryProps) {
  const [result, setResult] = useState(initialPage);
  const [search, setSearch] = useState("");
  const [classLevel, setClassLevel] = useState<number | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(initialPage.error);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [savedIds, setSavedIds] = useState(() => new Set(savedReferenceIds));
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const previousFilters = useRef<StudyMaterialsFilters>({
    search: "",
    classLevel: null,
    subject: null,
    page: 1,
  });

  useEffect(() => {
    if (
      previousFilters.current.search === search &&
      previousFilters.current.classLevel === classLevel &&
      previousFilters.current.subject === subject &&
      previousFilters.current.page === page
    ) {
      return;
    }
    previousFilters.current = { search, classLevel, subject, page };

    let active = true;
    setIsLoading(true);
    setError(null);

    const timeout = window.setTimeout(() => {
      void searchStudyMaterialsAction({
        search,
        classLevel,
        subject,
        page,
      })
        .then((nextResult) => {
          if (active) {
            setResult(nextResult);
            setError(nextResult.error);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(
              requestError instanceof Error
                ? requestError.message
                : "Study materials could not be loaded. Please try again.",
            );
          }
        })
        .finally(() => {
          if (active) {
            setIsLoading(false);
          }
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [search, classLevel, subject, page]);

  async function handleDownload(material: StudyMaterial) {
    setDownloadingId(material.id);
    setError(null);

    try {
      const signedFile = await createStudyMaterialSignedUrlAction(
        material.id,
        "download",
      );

      if (signedFile.error !== null) {
        setError(signedFile.error);
        return;
      }

      await startDownload(signedFile.url, signedFile.fileName);
    } catch (downloadError: unknown) {
      setError(
        downloadError instanceof Error
          ? downloadError.message
          : "The PDF could not be downloaded. Please try again.",
      );
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleSave(material: StudyMaterial) {
    const resourceId = String(material.id);
    const reference = `study_material:${resourceId}`;
    const isSaved = savedIds.has(reference);
    const result = isSaved
      ? await removeLibraryResourceAction({ type: "study_material", id: resourceId })
      : await saveLibraryResourceAction({ type: "study_material", id: resourceId });
    if (result.error) {
      setError(result.error);
      return;
    }
    setSavedIds((current) => {
      const next = new Set(current);
      if (isSaved) next.delete(reference);
      else next.add(reference);
      return next;
    });
    setSaveToast(isSaved ? "Removed from My Library." : "Saved to My Library.");
    window.setTimeout(() => setSaveToast(null), 2600);
  }

  async function handleView(material: StudyMaterial) {
    const pdfWindow = window.open("about:blank", "_blank");

    if (!pdfWindow) {
      setError("Your browser blocked the PDF tab. Allow pop-ups and try again.");
      return;
    }

    pdfWindow.opener = null;
    pdfWindow.document.title = "Preparing PDF";
    pdfWindow.document.body.textContent = "Preparing a secure PDF link...";
    setViewingId(material.id);
    setError(null);

    try {
      const signedFile = await createStudyMaterialSignedUrlAction(
        material.id,
        "view",
      );

      if (signedFile.error !== null) {
        pdfWindow.close();
        setError(signedFile.error);
        return;
      }

      if (!pdfWindow.closed) {
        pdfWindow.location.replace(signedFile.url);
      }
    } catch (viewError: unknown) {
      pdfWindow.close();
      setError(
        viewError instanceof Error
          ? viewError.message
          : "The PDF could not be opened. Please try again.",
      );
    } finally {
      setViewingId(null);
    }
  }

  const pageCount = Math.max(
    1,
    Math.ceil(result.totalCount / result.pageSize),
  );
  const hasFilters = Boolean(search.trim() || classLevel || subject);

  return (
    <div className="space-y-5">
      {saveToast ? (
        <div className="fixed left-3 right-3 top-20 z-90 rounded-xl border border-emerald-400/30 bg-[#17372e] px-4 py-3 text-sm text-emerald-100 shadow-2xl sm:left-auto sm:right-5">
          {saveToast}
        </div>
      ) : null}
      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(10rem,0.7fr)_minmax(12rem,0.8fr)]">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-[2.4rem] size-4 text-secondary"
            />
            <Input
              autoComplete="off"
              className="pl-10"
              helperText="Search title, subject, chapter, or description."
              label="Search materials"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="e.g. algebra or motion"
              type="search"
              value={search}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={fieldLabelStyles} htmlFor="study-material-class">
              Class
            </label>
            <select
              className={fieldControlStyles}
              id="study-material-class"
              onChange={(event) => {
                setClassLevel(
                  event.target.value ? Number(event.target.value) : null,
                );
                setPage(1);
              }}
              value={classLevel ?? ""}
            >
              <option value="">All classes</option>
              {STUDY_MATERIAL_CLASSES.map((level) => (
                <option key={level} value={level}>
                  Class {level}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              className={fieldLabelStyles}
              htmlFor="study-material-subject"
            >
              Subject
            </label>
            <select
              className={fieldControlStyles}
              id="study-material-subject"
              onChange={(event) => {
                setSubject(event.target.value || null);
                setPage(1);
              }}
              value={subject ?? ""}
            >
              <option value="">All subjects</option>
              {STUDY_MATERIAL_SUBJECTS.map((subjectName) => (
                <option key={subjectName} value={subjectName}>
                  {subjectName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-secondary">
          {error
            ? "Study materials unavailable"
            : isLoading
              ? "Updating study materials..."
              : `${result.totalCount} ${result.totalCount === 1 ? "material" : "materials"}`}
        </p>
        {isLoading ? <Loading label="Loading materials" size="sm" /> : null}
      </div>

      {error ? <FormMessage message={error} variant="error" /> : null}

      {!error && result.items.length === 0 && !isLoading ? (
        <EmptyState
          description={
            hasFilters
              ? "Try changing your search or filters to find another material."
              : "Published study materials will appear here as soon as they are added."
          }
          icon={BookOpenText}
          title={hasFilters ? "No matching materials" : "No study materials yet"}
        />
      ) : null}

      {!error && result.items.length > 0 ? (
        <div
          aria-busy={isLoading}
          className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${isLoading ? "opacity-60" : ""}`}
        >
          {result.items.map((material) => (
            <StudyMaterialCard
              isDownloading={downloadingId === material.id}
              isViewing={viewingId === material.id}
              isSaved={savedIds.has(`study_material:${material.id}`)}
              key={material.id}
              material={material}
              onDownload={handleDownload}
              onView={handleView}
              onSave={handleSave}
            />
          ))}
        </div>
      ) : null}

      {!error && result.totalCount > result.pageSize ? (
        <nav
          aria-label="Study materials pages"
          className="flex items-center justify-center gap-3 pt-2"
        >
          <Button
            disabled={page <= 1 || isLoading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            size="sm"
            variant="outline"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </Button>
          <span className="text-sm text-secondary">
            Page {page} of {pageCount}
          </span>
          <Button
            disabled={page >= pageCount || isLoading}
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            size="sm"
            variant="outline"
          >
            Next
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        </nav>
      ) : null}

    </div>
  );
}
