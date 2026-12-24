import { Bookmark, Download, FileText } from "lucide-react";

import { Button, Card } from "@/components/ui";
import type { StudyMaterial } from "@/types/study-materials";

interface StudyMaterialCardProps {
  isDownloading: boolean;
  isViewing: boolean;
  isSaved: boolean;
  material: StudyMaterial;
  onDownload: (material: StudyMaterial) => void;
  onView: (material: StudyMaterial) => void;
  onSave: (material: StudyMaterial) => void;
}


function formatFileSize(fileSize: number) {
  if (!Number.isFinite(fileSize) || fileSize <= 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = fileSize;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}


function formatUploadDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function StudyMaterialCard({
  isDownloading,
  isViewing,
  isSaved,
  material,
  onDownload,
  onView,
  onSave,
}: StudyMaterialCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-floating motion-reduce:transition-none">
      <div className="flex items-start justify-between gap-3 px-5 pt-5">
        <span className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <FileText aria-hidden="true" className="size-5" />
        </span>
        <span className="rounded-full border border-danger/20 bg-danger/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-rose-200">
          PDF
        </span>
      </div>

      <div className="flex-1 px-5 pb-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-violet-200">
            {material.subject}
          </span>
          <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-blue-200">
            Class {material.classLevel}
          </span>
        </div>

        <h2 className="mt-3 line-clamp-2 text-base font-semibold leading-6 text-foreground">
          {material.title}
        </h2>
        <p className="mt-1 text-xs font-medium text-secondary">
          {material.chapterName}
        </p>
        {material.description ? (
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-secondary">
            {material.description}
          </p>
        ) : null}

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs">
          <div>
            <dt className="text-secondary">File size</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatFileSize(material.fileSize)}
            </dd>
          </div>
          <div>
            <dt className="text-secondary">Uploaded</dt>
            <dd className="mt-1 font-medium text-foreground">
              <time dateTime={material.createdAt}>
                {formatUploadDate(material.createdAt)}
              </time>
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border bg-background-secondary/50 p-4">
        <Button
          aria-busy={isViewing}
          disabled={isViewing}
          onClick={() => onView(material)}
          size="sm"
        >
          {isViewing ? "Opening..." : "View PDF"}
        </Button>
        <Button
          aria-label={`Download ${material.title}`}
          aria-busy={isDownloading}
          disabled={isDownloading}
          onClick={() => onDownload(material)}
          size="sm"
          variant="outline"
        >
          <Download aria-hidden="true" className="size-4" />
          {isDownloading ? "Preparing..." : "Download"}
        </Button>
        <Button
          aria-label={isSaved ? `Remove ${material.title} from My Library` : `Save ${material.title} to My Library`}
          className="col-span-2"
          onClick={() => onSave(material)}
          size="sm"
          variant={isSaved ? "secondary" : "ghost"}
        >
          <Bookmark aria-hidden="true" className={`size-4 ${isSaved ? "fill-current" : ""}`} />
          {isSaved ? "Saved to My Library" : "Save to My Library"}
        </Button>
      </div>
    </Card>
  );
}
