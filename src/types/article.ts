export type ArticleCategory =
  | 'research-paper'
  | 'industry-news'
  | 'product-release'
  | 'technical-update'
  | 'general';

export type ArticleSource =
  | 'huggingface'
  | 'arxiv'
  | 'openai'
  | 'anthropic'
  | 'deepmind'
  | 'newsapi'
  | 'theregister'
  | 'siliconangle'
  | 'newsapi-supply'
  | '36kr'
  | 'jiqizhixin'
  | 'unknown';

export type ArticleBrand =
  | 'claude'
  | 'openai'
  | 'gemini'
  | 'minimax'
  | 'zhipu'
  | 'other';

export type ArticleSector =
  | 'chip'
  | 'compute'
  | 'datacenter'
  | 'infrastructure'
  | 'investment'
  | 'general-supply';

export interface Article {
  id: string;
  title: string;
  summary: string;
  url: string;
  source: ArticleSource;
  sourceLabel: string;
  publishedAt: string;
  category: ArticleCategory;
  isTechnical: boolean;
  thumbnail?: string;
  authors?: string[];
  tags?: string[];
  tutorial?: TutorialData;
  // Brand & sector classification
  brand?: ArticleBrand;
  sector?: ArticleSector;
  isSupplyChain?: boolean;
  // Pre-translation originals
  originalTitle?: string;
  originalSummary?: string;
}

export interface TutorialData {
  generatedAt: string;
  content: string;
  modelUsed: string;
  tokenCount?: number;
}

export interface ClassificationResult {
  category: ArticleCategory;
  isTechnical: boolean;
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  brand?: ArticleBrand;
  sector?: ArticleSector;
  isSupplyChain?: boolean;
}
