export interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  mainImageUrl: string;
  authorUsername: string;
  categoryName: string;
  tags: string[];
  status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'ARCHIVED';
  publishedAt?: string;
  viewCount: number;
  featured: boolean;
  breaking: boolean;
}

export interface ArticleCreateRequest {
  title: string;
  summary: string;
  content: string;
  categoryId: number;
  tags: string[];
  featured: boolean;
  breaking: boolean;
}

export interface ArticleListResponse {
  id: number;
  title: string;
  slug: string;
  summary: string;
  mainImageUrl: string;
  authorUsername: string;
  categoryName: string;
  publishedAt?: string;
  viewCount: number;
  status: 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'ARCHIVED';
  featured: boolean;
  breaking: boolean;
}

export interface CategoryListResponse{
  id: number;
  name: string;
}