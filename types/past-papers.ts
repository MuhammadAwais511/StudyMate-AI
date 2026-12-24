export interface PastPaper {
  id: number;
  title: string;
  description: string;
  classLevel: number;
  subject: string;
  board: string;
  examYear: number;
  fileName: string;
  fileSize: number | null;
  createdAt: string;
}

export interface PastPapersPage {
  items: PastPaper[];
  page: number;
  pageSize: number;
  totalCount: number;
  error: string | null;
}

export interface PastPapersFilters {
  search: string;
  classLevel: number | null;
  subject: string | null;
  board: string | null;
  examYear: number | null;
  page: number;
}

export interface PastPaperFilterOptions {
  boards: string[];
  years: number[];
}

export type PastPaperSignedUrlResult =
  | { error: null; fileName: string; url: string }
  | { error: string; fileName: null; url: null };
