export interface StudyMaterial {
  id: number;
  title: string;
  description: string;
  classLevel: number;
  subject: string;
  chapterName: string;
  fileName: string;
  fileSize: number;
  createdAt: string;
}

export interface StudyMaterialsPage {
  items: StudyMaterial[];
  page: number;
  pageSize: number;
  totalCount: number;
  error: string | null;
}

export interface StudyMaterialsFilters {
  search: string;
  classLevel: number | null;
  subject: string | null;
  page: number;
}

export type StudyMaterialSignedUrlResult =
  | { error: null; fileName: string; url: string }
  | { error: string; fileName: null; url: null };
