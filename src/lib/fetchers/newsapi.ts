import { RawFeedItem } from '@/types/feed';

interface NewsAPIArticle {
  title: string;
  description: string | null;
  url: string;
  publishedAt: string;
  urlToImage: string | null;
  author: string | null;
  source: { name: string };
}

interface NewsAPIResponse {
  status: string;
  totalResults: number;
  articles: NewsAPIArticle[];
  message?: string;
}

export async function fetchNewsAPI(query: string): Promise<RawFeedItem[]> {
  const apiKey = process.env.NEWSAPI_KEY;
  if (!apiKey) {
    console.warn('[NewsAPI] NEWSAPI_KEY not set, skipping.');
    return [];
  }

  const params = new URLSearchParams({
    q: query,
    language: 'en',
    sortBy: 'publishedAt',
    pageSize: '20',
    apiKey,
  });

  try {
    const res = await fetch(`https://newsapi.org/v2/everything?${params}`, {
      next: { revalidate: 3600 },
    });

    const data: NewsAPIResponse = await res.json();

    if (data.status !== 'ok') {
      console.warn('[NewsAPI] Non-ok status:', data.message);
      return [];
    }

    return data.articles
      .filter((a) => a.title && a.title !== '[Removed]')
      .map((article) => ({
        title: article.title,
        link: article.url,
        contentSnippet: article.description ?? '',
        isoDate: article.publishedAt,
        creator: article.author ?? article.source.name,
        enclosure: article.urlToImage
          ? { url: article.urlToImage, type: 'image/jpeg' }
          : undefined,
      }));
  } catch (error) {
    console.error('[NewsAPI] Fetch failed:', (error as Error).message);
    return [];
  }
}
