export type ContentStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'ARCHIVED';
export type ContentVisibility = 'PRIVATE' | 'MEMBERS' | 'UNLISTED_QR' | 'PUBLIC';

export interface Content {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  status: ContentStatus;
  visibility: ContentVisibility;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface CreateContentDto {
  title: string;
  slug: string;
  summary: string;
  body: string;
  category: string;
  status: ContentStatus;
  visibility: ContentVisibility;
}