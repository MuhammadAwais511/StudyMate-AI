"use client";

import { ChevronLeft, ChevronRight, FileText, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import {
  createPastPaperSignedUrlAction,
  searchPastPapersAction,
} from "@/app/dashboard/past-papers/actions";
import {
  removeLibraryResourceAction,
  saveLibraryResourceAction,
} from "@/app/dashboard/my-library/actions";
import { PastPaperCard } from "@/components/past-papers/past-paper-card";
import { FormMessage } from "@/components/auth/form-message";
import {
  PAST_PAPER_CLASSES,
  PAST_PAPER_SUBJECTS,
} from "@/config/past-papers";
import { Button, Card, EmptyState, Input, Loading } from "@/components/ui";
import {
  fieldControlStyles,
  fieldLabelStyles,
} from "@/components/ui/field-styles";
import type {
  PastPaper,
  PastPaperFilterOptions,
  PastPapersFilters,
  PastPapersPage,
} from "@/types/past-papers";

interface PastPapersLibraryProps {
  initialPage: PastPapersPage;
  filterOptions: PastPaperFilterOptions;
  publishedCount: number;
  savedReferenceIds: string[];
}

function startDownload(url: string, fileName: string) {
  return fetch(url).then(async (response) => {
    if (!response.ok) throw new Error("The PDF could not be downloaded.");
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

export function PastPapersLibrary({
  initialPage,
  filterOptions,
  publishedCount,
  savedReferenceIds,
}: PastPapersLibraryProps) {
  const [result, setResult] = useState(initialPage);
  const [search, setSearch] = useState("");
  const [classLevel, setClassLevel] = useState<number | null>(null);
  const [subject, setSubject] = useState<string | null>(null);
  const [board, setBoard] = useState<string | null>(null);
  const [examYear, setExamYear] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(initialPage.error);
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [savedIds, setSavedIds] = useState(() => new Set(savedReferenceIds));
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const previousFilters = useRef<PastPapersFilters>({
    search: "", classLevel: null, subject: null, board: null, examYear: null, page: 1,
  });

  useEffect(() => {
    const filters = { search, classLevel, subject, board, examYear, page };
    if (
      previousFilters.current.search === filters.search &&
      previousFilters.current.classLevel === filters.classLevel &&
      previousFilters.current.subject === filters.subject &&
      previousFilters.current.board === filters.board &&
      previousFilters.current.examYear === filters.examYear &&
      previousFilters.current.page === filters.page
    ) return;
    previousFilters.current = filters;

    let active = true;
    setIsLoading(true);
    setError(null);
    const timeout = window.setTimeout(() => {
      void searchPastPapersAction(filters)
        .then((next) => {
          if (active) {
            setResult(next);
            setError(next.error);
          }
        })
        .catch((requestError: unknown) => {
          if (active) {
            setError(requestError instanceof Error ? requestError.message : "Past papers could not be loaded.");
          }
        })
        .finally(() => active && setIsLoading(false));
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [search, classLevel, subject, board, examYear, page]);

  async function handleView(paper: PastPaper) {
    const pdfWindow = window.open("about:blank", "_blank");
    if (!pdfWindow) {
      setError("Your browser blocked the PDF tab. Allow pop-ups and try again.");
      return;
    }
    pdfWindow.opener = null;
    pdfWindow.document.title = "Preparing PDF";
    pdfWindow.document.body.textContent = "Preparing a secure PDF link...";
    setViewingId(paper.id);
    setError(null);
    try {
      const signed = await createPastPaperSignedUrlAction(paper.id, "view");
      if (signed.error !== null) {
        pdfWindow.close();
        setError(signed.error);
        return;
      }
      if (!pdfWindow.closed) pdfWindow.location.replace(signed.url);
    } catch (viewError) {
      pdfWindow.close();
      setError(viewError instanceof Error ? viewError.message : "The PDF could not be opened.");
    } finally {
      setViewingId(null);
    }
  }

  async function handleDownload(paper: PastPaper) {
    setDownloadingId(paper.id);
    setError(null);
    try {
      const signed = await createPastPaperSignedUrlAction(paper.id, "download");
      if (signed.error !== null) {
        setError(signed.error);
        return;
      }

      await startDownload(signed.url, signed.fileName);
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : "The PDF could not be downloaded.");
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleSave(paper: PastPaper) {
    const reference = `past_paper:${paper.id}`;
    const isSaved = savedIds.has(reference);
    const result = isSaved
      ? await removeLibraryResourceAction({ type: "past_paper", id: String(paper.id) })
      : await saveLibraryResourceAction({ type: "past_paper", id: String(paper.id) });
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

  function clearFilters() {
    setSearch("");
    setClassLevel(null);
    setSubject(null);
    setBoard(null);
    setExamYear(null);
    setPage(1);
  }

  const pageCount = Math.max(1, Math.ceil(result.totalCount / result.pageSize));
  const hasFilters = Boolean(search.trim() || classLevel || subject || board || examYear);
  const activeBadges = [
    search.trim() ? `Search: ${search.trim()}` : null,
    classLevel ? `Class ${classLevel}` : null,
    subject,
    board,
    examYear ? String(examYear) : null,
  ].filter((badge): badge is string => Boolean(badge));

  return (
    <div className="space-y-5">
      {saveToast ? (
        <div className="fixed left-3 right-3 top-20 z-90 rounded-xl border border-emerald-400/30 bg-[#17372e] px-4 py-3 text-sm text-emerald-100 shadow-2xl sm:left-auto sm:right-5">
          {saveToast}
        </div>
      ) : null}
      <Card className="p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-[2.4rem] size-4 text-secondary" />
            <Input
              autoComplete="off"
              className="pl-10"
              helperText="Search title, subject, board or description."
              label="Search past papers"
              onChange={(event) => { setSearch(event.target.value); setPage(1); }}
              placeholder="e.g. Physics Karachi"
              type="search"
              value={search}
            />
          </div>
          {[
            { id: "past-paper-class", label: "Class", value: classLevel ? String(classLevel) : "", options: PAST_PAPER_CLASSES.map(String), onChange: (v: string) => setClassLevel(v ? Number(v) : null) },
            { id: "past-paper-subject", label: "Subject", value: subject ?? "", options: [...PAST_PAPER_SUBJECTS], onChange: setSubject },
            { id: "past-paper-board", label: "Board", value: board ?? "", options: filterOptions.boards, onChange: setBoard },
            { id: "past-paper-year", label: "Year", value: examYear ? String(examYear) : "", options: filterOptions.years.map(String), onChange: (v: string) => setExamYear(v ? Number(v) : null) },
          ].map((filter) => (
            <div className="flex flex-col gap-1.5" key={filter.id}>
              <label className={fieldLabelStyles} htmlFor={filter.id}>{filter.label}</label>
              <select
                className={fieldControlStyles}
                id={filter.id}
                onChange={(event) => { filter.onChange(event.target.value || ""); setPage(1); }}
                value={filter.value}
              >
                <option value="">All {filter.label.toLowerCase()}s</option>
                {filter.options.map((option) => (
                  <option key={option} value={option}>{filter.label === "Class" ? `Class ${option}` : option}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {activeBadges.map((badge) => (
            <span key={badge} className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs text-violet-200">{badge}</span>
          ))}
          <Button disabled={!hasFilters} onClick={clearFilters} size="sm" variant="ghost">
            Clear filters
          </Button>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-secondary">
          {publishedCount} published {publishedCount === 1 ? "paper" : "papers"} · {error ? "unavailable" : isLoading ? "updating..." : `${result.totalCount} matching`}
        </p>
        {isLoading ? <Loading label="Loading past papers" size="sm" /> : null}
      </div>

      {error ? <FormMessage message={error} variant="error" /> : null}

      {!error && isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading past papers">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-96 animate-pulse rounded-xl border border-border bg-background-secondary" />
          ))}
        </div>
      ) : null}

      {!error && !isLoading && result.items.length === 0 ? (
        <EmptyState
          description={hasFilters ? "Try changing your search or filters." : "Published past papers will appear here when they are added."}
          icon={FileText}
          title={hasFilters ? "No matching past papers" : "No past papers yet"}
        />
      ) : null}

      {!error && !isLoading && result.items.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {result.items.map((paper) => (
            <PastPaperCard
              key={paper.id}
              paper={paper}
              isDownloading={downloadingId === paper.id}
              isSaved={savedIds.has(`past_paper:${paper.id}`)}
              isViewing={viewingId === paper.id}
              onDownload={handleDownload}
              onView={handleView}
              onSave={handleSave}
            />
          ))}
        </div>
      ) : null}

      {!error && result.totalCount > result.pageSize ? (
        <nav aria-label="Past papers pages" className="flex items-center justify-center gap-3 pt-2">
          <Button disabled={page <= 1 || isLoading} onClick={() => setPage((current) => Math.max(1, current - 1))} size="sm" variant="outline">
            <ChevronLeft aria-hidden="true" className="size-4" /> Previous
          </Button>
          <span className="text-sm text-secondary">Page {page} of {pageCount}</span>
          <Button disabled={page >= pageCount || isLoading} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} size="sm" variant="outline">
            Next <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
