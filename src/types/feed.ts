import { ArticleCategory, ArticleSource } from './article';

export interface FeedSourceConfig {
  id: ArticleSource;
  label: string;
  type: 'rss' | 'newsapi';
  url?: string;
  newsapiQuery?: string;
  color: string;
  defaultCategory: ArticleCategory;
}

export interface RawFeedItem {
  title: string;
  link?: string;
  pubDate?: string;
  contentSnippet?: string;
  content?: string;
  creator?: string;
  categories?: string[];
  enclosure?: { url: string; type: string };
  isoDate?: string;
  [key: string]: unknown;
}
