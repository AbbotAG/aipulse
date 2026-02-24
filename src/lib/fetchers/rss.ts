import Parser from 'rss-parser';
import { RawFeedItem } from '@/types/feed';
import { FeedSourceConfig } from '@/types/feed';

const parser = new Parser({
  timeout: 12000,
  headers: {
    'User-Agent': 'AI-News-Aggregator/1.0 (RSS reader; compatible)',
    Accept: 'application/rss+xml, application/xml, text/xml, */*',
  },
  customFields: {
    item: [
      ['media:thumbnail', 'mediaThumbnail'],
      ['media:content', 'mediaContent'],
    ],
  },
});

export async function fetchRSSFeed(source: FeedSourceConfig): Promise<RawFeedItem[]> {
  if (!source.url) return [];

  try {
    const feed = await parser.parseURL(source.url);
    return (feed.items ?? []).slice(0, 30) as unknown as RawFeedItem[];
  } catch (error) {
    console.error(`[RSS] Failed to fetch ${source.id}:`, (error as Error).message);
    return [];
  }
}
