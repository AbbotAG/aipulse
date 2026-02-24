import { Article } from '@/types/article';

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

function titleSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;

  const getBigrams = (str: string) => {
    const bigrams = new Set<string>();
    for (let i = 0; i < str.length - 1; i++) {
      bigrams.add(str.slice(i, i + 2));
    }
    return bigrams;
  };

  const bigramsA = getBigrams(a);
  const bigramsB = getBigrams(b);
  let intersection = 0;
  for (const bigram of bigramsA) {
    if (bigramsB.has(bigram)) intersection++;
  }

  return (2 * intersection) / (bigramsA.size + bigramsB.size);
}

export function deduplicateArticles(articles: Article[]): Article[] {
  const seenUrls = new Set<string>();
  const result: Article[] = [];

  for (const article of articles) {
    if (!article.url) continue;
    const normalizedUrl = article.url.replace(/\/$/, '').toLowerCase();
    if (seenUrls.has(normalizedUrl)) continue;

    const normalizedTitle = normalizeTitle(article.title);
    const isDuplicate = result.some(
      (existing) =>
        titleSimilarity(normalizeTitle(existing.title), normalizedTitle) > 0.85
    );
    if (isDuplicate) continue;

    seenUrls.add(normalizedUrl);
    result.push(article);
  }

  return result;
}
