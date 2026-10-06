export interface SearchResultItem {
  id: string;
  title: string;
  category: string;
  type: 'navigation' | 'content' | 'document' | 'user';
  tabTarget?: string;
}

export type StatusType = 'DRAFT' | 'REVIEW' | 'PUBLISHED';
export type VisibilityType = 'PRIVATE' | 'MEMBERS' | 'UNLISTED_QR' | 'PUBLIC';

export interface ContentFormData {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  status: StatusType;
  visibility: VisibilityType;
  category: string;
  channels: {
    publicWeb: boolean;
    wordPress: boolean;
    ai: boolean;
    guideQr: boolean;
  };
}

export interface Stats {
  contentsCount: number;
  reviewersCount: number;
  documentsCount: number;
  aiJobsCount: number;
}

export interface DocUploadState {
  mode: 'upload' | 'url';
  url: string;
  fileName: string;
}