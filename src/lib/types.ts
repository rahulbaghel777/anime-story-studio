export type ApprovalStatus = 'draft' | 'needs_review' | 'approved' | 'rejected';
export type SeriesType = 'anime_continuation' | 'manga_manwha';
export type Language = 'en' | 'hi';

export interface Series {
  id: string;
  title: string;
  type: SeriesType;
  description: string;
  sourceStatus: 'licensed' | 'permission_pending' | 'original' | 'commentary_only';
  createdAt: string;
}

export interface Scene {
  id: string;
  order: number;
  heading: string;
  narrationEn: string;
  narrationHi: string;
  visualPlan: string;
  sourceNote: string;
  approval: ApprovalStatus;
}

export interface Episode {
  id: string;
  seriesId: string;
  title: string;
  arc: string;
  chapterRange: string;
  targetMinutes: number;
  scenes: Scene[];
  approval: ApprovalStatus;
  updatedAt: string;
}
