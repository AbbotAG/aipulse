import { Article } from '@/types/article';
import { RawFeedItem, FeedSourceConfig } from '@/types/feed';
import { FEED_SOURCES } from './sources.config';
import { fetchRSSFeed } from './rss';
import { fetchNewsAPI } from './newsapi';
import { classifyArticle } from '@/lib/ai/classifier';
import { generateArticleId } from '@/lib/utils/slugify';
import { deduplicateArticles } from '@/lib/utils/dedup';
import { translateToZh } from '@/lib/translation/translate';

function normalizeArticle(
  raw: RawFeedItem,
  source: FeedSourceConfig
): Omit<Article, 'category' | 'isTechnical'> {
  const publishedAt =
    raw.isoDate ?? raw.pubDate ?? new Date().toISOString();

  const mediaThumb = raw.mediaThumbnail as { $?: { url?: string } } | undefined;
  const mediaContent = raw.mediaContent as { $?: { url?: string } } | undefined;

  const thumbnail =
    mediaThumb?.['$']?.url ??
    mediaContent?.['$']?.url ??
    (raw.enclosure?.url && raw.enclosure.type?.startsWith('image/')
      ? raw.enclosure.url
      : undefined);

  // Atom feeds (The Register) may put URL in 'id' field
  const url = raw.link ?? (raw['id'] as string | undefined) ?? '';

  return {
    id: generateArticleId(url || raw.title, publishedAt),
    title: (raw.title ?? 'Untitled').trim(),
    summary: (raw.contentSnippet ?? raw.content ?? '').slice(0, 400).trim(),
    url,
    source: source.id,
    sourceLabel: source.label,
    publishedAt,
    thumbnail,
    authors: raw.creator ? [raw.creator] : [],
    tags: raw.categories ?? [],
  };
}

async function processSource(source: FeedSourceConfig): Promise<Article[]> {
  let rawItems: RawFeedItem[];

  if (source.type === 'rss') {
    rawItems = await fetchRSSFeed(source);
  } else if (source.type === 'newsapi') {
    rawItems = await fetchNewsAPI(source.newsapiQuery!);
  } else {
    rawItems = [];
  }

  const articles: Article[] = [];

  for (const raw of rawItems) {
    const base = normalizeArticle(raw, source);

    // --- Translation (with cache; graceful degradation on rate-limit) ---
    const translatedTitle = await translateToZh(base.title);
    const translatedSummary = await translateToZh(base.summary);

    const didTranslateTitle = translatedTitle !== base.title;
    const didTranslateSummary = translatedSummary !== base.summary;

    // --- Classification uses BOTH original + translated text for best coverage ---
    const classification = classifyArticle(
      translatedTitle,
      translatedSummary,
      source.defaultCategory,
      didTranslateTitle ? base.title : undefined,
      didTranslateSummary ? base.summary : undefined,
    );

    articles.push({
      ...base,
      category: classification.category,
      isTechnical: classification.isTechnical,
      brand: classification.brand,
      sector: classification.sector,
      isSupplyChain: classification.isSupplyChain,
      title: translatedTitle,
      summary: translatedSummary,
      originalTitle: didTranslateTitle ? base.title : undefined,
      originalSummary: didTranslateSummary ? base.summary : undefined,
    } satisfies Article);
  }

  return articles;
}

export async function aggregateAllSources(): Promise<Article[]> {
  const results = await Promise.allSettled(
    FEED_SOURCES.map((source) => processSource(source))
  );

  const allArticles: Article[] = results
    .filter(
      (r): r is PromiseFulfilledResult<Article[]> => r.status === 'fulfilled'
    )
    .flatMap((r) => r.value);

  const deduped = deduplicateArticles(allArticles);

  return deduped.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}
