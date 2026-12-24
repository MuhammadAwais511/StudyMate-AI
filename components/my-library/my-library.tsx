"use client";

import { Bookmark, FileText, Search, Star } from "lucide-react";
import { useMemo, useState } from "react";

import { removeLibraryResourceAction, toggleLibraryFavoriteAction } from "@/app/dashboard/my-library/actions";
import { createStudyMaterialSignedUrlAction } from "@/app/dashboard/study-materials/actions";
import { createPastPaperSignedUrlAction } from "@/app/dashboard/past-papers/actions";
import { Button, Card, EmptyState, Input } from "@/components/ui";
import { fieldControlStyles, fieldLabelStyles } from "@/components/ui/field-styles";
import { FormMessage } from "@/components/auth/form-message";
import type { SavedResource } from "@/types/my-library";

type Tab = "all" | "study_material" | "past_paper" | "favorites";

interface MyLibraryProps {
  initialItems: SavedResource[];
  initialError: string | null;
}

function formatSize(value: number | null) {
  if (value === null || value <= 0) return "Unknown";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

async function downloadUrl(url: string, fileName: string) {
  const response = await fetch(url);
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
}

export function MyLibrary({ initialItems, initialError }: MyLibraryProps) {
  const [items, setItems] = useState(initialItems);
  const [error, setError] = useState(initialError);
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [sort, setSort] = useState("recent");
  const [busy, setBusy] = useState<string | null>(null);

  const subjects = useMemo(
    () => [...new Set(items.map((item) => item.subject))].sort(),
    [items],
  );

  const filtered = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    const result = items.filter((item) => {
      if (tab === "study_material" && item.resourceType !== "study_material") return false;
      if (tab === "past_paper" && item.resourceType !== "past_paper") return false;
      if (tab === "favorites" && !item.isFavorite) return false;
      if (subject && item.subject !== subject) return false;
      if (classLevel && item.classLevel !== Number(classLevel)) return false;
      if (
        normalized &&
        ![
          item.title,
          item.subject,
          item.chapterName ?? "",
          item.board ?? "",
        ].some((value) => value.toLowerCase().includes(normalized))
      ) return false;
      return true;
    });
    return result.sort((a, b) => {
      if (sort === "oldest") return a.savedAt.localeCompare(b.savedAt);
      if (sort === "title") return a.title.localeCompare(b.title);
      return b.savedAt.localeCompare(a.savedAt);
    });
  }, [items, tab, search, subject, classLevel, sort]);

  const tabCount = (target: Tab) =>
    target === "all"
      ? items.length
      : target === "favorites"
        ? items.filter((item) => item.isFavorite).length
        : items.filter((item) => item.resourceType === target).length;

  async function favorite(item: SavedResource) {
    setBusy(`favorite:${item.resourceId}`);
    const result = await toggleLibraryFavoriteAction({
      type: item.resourceType,
      id: item.resourceId,
      favorite: !item.isFavorite,
    });
    setBusy(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    setItems((current) =>
      current.map((row) =>
        row.resourceId === item.resourceId
          ? { ...row, isFavorite: result.isFavorite ?? !row.isFavorite }
          : row,
      ),
    );
  }

  async function remove(item: SavedResource) {
    if (!window.confirm(`Remove "${item.title}" from My Library?`)) return;
    setBusy(`remove:${item.resourceId}`);
    const result = await removeLibraryResourceAction({
      type: item.resourceType,
      id: item.resourceId,
    });
    setBusy(null);
    if (result.error) {
      setError(result.error);
      return;
    }
    setItems((current) => current.filter((row) => row.resourceId !== item.resourceId));
  }

  async function openPdf(item: SavedResource, disposition: "view" | "download") {
    setBusy(`${disposition}:${item.resourceId}`);
    const numericStudyMaterialId = Number(item.resourceId);
    const signed =
      item.resourceType === "study_material"
        ? await createStudyMaterialSignedUrlAction(
            Number.isSafeInteger(numericStudyMaterialId) &&
              numericStudyMaterialId > 0
              ? numericStudyMaterialId
              : 0,
            disposition,
          )
        : await createPastPaperSignedUrlAction(Number(item.resourceId), disposition);
    setBusy(null);
    if (signed.error !== null) {
      setError(signed.error);
      return;
    }
    if (disposition === "view") {
      window.open(signed.url, "_blank", "noopener,noreferrer");
    } else {
      await downloadUrl(signed.url, signed.fileName);
    }
  }

  const tabs: { value: Tab; label: string }[] = [
    { value: "all", label: "All Saved" },
    { value: "study_material", label: "Study Materials" },
    { value: "past_paper", label: "Past Papers" },
    { value: "favorites", label: "Favorites" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-primary">Personal collection</p>
        <h1 className="mt-1 text-2xl font-semibold text-foreground sm:text-3xl">My Library</h1>
        <p className="mt-2 text-sm text-secondary">Your personal collection of saved study materials and past examination papers.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[["Saved resources", items.length], ["Study materials", tabCount("study_material")], ["Past papers", tabCount("past_paper")]].map(([label, count]) => (
          <Card className="p-4" key={String(label)}>
            <p className="text-xs text-secondary">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{count}</p>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_.7fr_.7fr_.7fr]">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-[2.4rem] z-10 size-4 text-secondary" />
            <Input className="pl-10" label="Search" onChange={(event) => setSearch(event.target.value)} value={search} />
          </div>
          <div>
            <label className={fieldLabelStyles} htmlFor="library-subject">Subject</label>
            <select className={fieldControlStyles} id="library-subject" onChange={(event) => setSubject(event.target.value)} value={subject}>
              <option value="">All subjects</option>
              {subjects.map((value) => <option key={value}>{value}</option>)}
            </select>
          </div>
          <div>
            <label className={fieldLabelStyles} htmlFor="library-class">Class</label>
            <select className={fieldControlStyles} id="library-class" onChange={(event) => setClassLevel(event.target.value)} value={classLevel}>
              <option value="">All classes</option>
              {[9,10,11,12].map((value) => <option key={value} value={value}>Class {value}</option>)}
            </select>
          </div>
          <div>
            <label className={fieldLabelStyles} htmlFor="library-sort">Sort</label>
            <select className={fieldControlStyles} id="library-sort" onChange={(event) => setSort(event.target.value)} value={sort}>
              <option value="recent">Recently Added</option>
              <option value="oldest">Oldest Added</option>
              <option value="title">Title A-Z</option>
            </select>
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <Button key={item.value} onClick={() => setTab(item.value)} size="sm" variant={tab === item.value ? "primary" : "outline"}>
            {item.label} <span className="opacity-70">{tabCount(item.value)}</span>
          </Button>
        ))}
      </div>

      {error ? <FormMessage message={error} variant="error" /> : null}

      {filtered.length === 0 ? (
        <EmptyState
          description={items.length === 0 ? "Your library is empty. Save useful study materials and past papers to access them here." : "No resources found. Try another search or change your filters."}
          icon={Bookmark}
          title={items.length === 0 ? "Your library is empty" : "No resources found"}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <Card className="flex h-full flex-col p-5" key={`${item.resourceType}:${item.resourceId}`}>
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="size-5" /></span>
                <button aria-label={item.isFavorite ? "Remove from favorites" : "Add to favorites"} onClick={() => void favorite(item)} className="rounded-lg p-2 text-secondary hover:bg-white/5 hover:text-amber-300">
                  <Star className={`size-5 ${item.isFavorite ? "fill-amber-300 text-amber-300" : ""}`} />
                </button>
              </div>
              <h2 className="mt-4 font-semibold text-foreground">{item.title}</h2>
              <p className="mt-1 text-xs text-secondary">Class {item.classLevel} · {item.subject}</p>
              {item.resourceType === "study_material" ? <p className="mt-2 text-sm text-secondary">{item.chapterName}</p> : <p className="mt-2 text-sm text-secondary">{item.board} · {item.examYear}</p>}
              <p className="mt-3 truncate text-xs text-secondary" title={item.fileName}>{item.fileName} · {formatSize(item.fileSize)}</p>
              <p className="mt-2 text-xs text-secondary">Saved {new Date(item.savedAt).toLocaleDateString()}</p>
              <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                <Button disabled={busy !== null} onClick={() => void openPdf(item, "view")} size="sm">View PDF</Button>
                <Button disabled={busy !== null} onClick={() => void openPdf(item, "download")} size="sm" variant="outline">Download</Button>
                <Button className="col-span-2" disabled={busy !== null} onClick={() => void remove(item)} size="sm" variant="ghost">Remove from Library</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
