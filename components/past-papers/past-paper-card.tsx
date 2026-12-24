import { Bookmark, Download, Eye, FileText } from "lucide-react";

import { Button, Card } from "@/components/ui";
import type { PastPaper } from "@/types/past-papers";

function formatFileSize(fileSize: number | null) {
  if (fileSize === null || !Number.isFinite(fileSize) || fileSize <= 0) {
    return "Unknown";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = fileSize;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

interface PastPaperCardProps {
  paper: PastPaper;
  isViewing: boolean;
  isDownloading: boolean;
  isSaved: boolean;
  onView: (paper: PastPaper) => void;
  onDownload: (paper: PastPaper) => void;
  onSave: (paper: PastPaper) => void;
}

export function PastPaperCard({
  paper,
  isViewing,
  isDownloading,
  isSaved,
  onView,
  onDownload,
  onSave,
}: PastPaperCardProps) {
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
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-violet-200">
            {paper.subject}
          </span>
          <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-blue-200">
            Class {paper.classLevel}
          </span>
        </div>
        <h2 className="mt-3 line-clamp-2 text-base font-semibold leading-6 text-foreground">
          {paper.title}
        </h2>
        {paper.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-secondary">
            {paper.description}
          </p>
        ) : null}

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs">
          <div>
            <dt className="text-secondary">Board</dt>
            <dd className="mt-1 font-medium text-foreground">{paper.board}</dd>
          </div>
          <div>
            <dt className="text-secondary">Examination year</dt>
            <dd className="mt-1 font-medium text-foreground">{paper.examYear}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-secondary">File</dt>
            <dd className="mt-1 truncate font-medium text-foreground" title={paper.fileName}>
              {paper.fileName}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-secondary">File size</dt>
            <dd className="mt-1 font-medium text-foreground">
              {formatFileSize(paper.fileSize)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-border bg-background-secondary/50 p-4">
        <Button
          aria-busy={isViewing}
          disabled={isViewing}
          onClick={() => onView(paper)}
          size="sm"
        >
          <Eye aria-hidden="true" className="size-4" />
          {isViewing ? "Opening..." : "View PDF"}
        </Button>
        <Button
          aria-busy={isDownloading}
          disabled={isDownloading}
          onClick={() => onDownload(paper)}
          size="sm"
          variant="outline"
        >
          <Download aria-hidden="true" className="size-4" />
          {isDownloading ? "Preparing..." : "Download"}
        </Button>
        <Button
          aria-label={isSaved ? `Remove ${paper.title} from My Library` : `Save ${paper.title} to My Library`}
          className="col-span-2"
          onClick={() => onSave(paper)}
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
