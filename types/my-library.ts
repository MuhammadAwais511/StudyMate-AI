export type SavedResourceType = "study_material" | "past_paper";

export interface SavedResource {
  id: number;
  resourceType: SavedResourceType;
  resourceId: string;
  isFavorite: boolean;
  savedAt: string;
  title: string;
  classLevel: number;
  subject: string;
  fileName: string;
  fileSize: number | null;
  chapterName?: string;
  board?: string;
  examYear?: number;
}
