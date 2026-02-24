import { NextRequest, NextResponse } from 'next/server';
import { aggregateAllSources } from '@/lib/fetchers/aggregator';
import { memCache } from '@/lib/cache/memoryCache';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';
import { Article } from '@/types/article';

const CACHE_KEY = 'news:feed:all';
const MEM_TTL = 30 * 60;   // 30 min in-memory
const FILE_TTL = 60 * 60;  // 60 min file cache
const MAX_AGE_DAYS = 14;   // Only show articles from last 14 days

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const source = searchParams.get('source');
  const search = searchParams.get('search')?.toLowerCase();
  const brand = searchParams.get('brand');
  const sector = searchParams.get('sector');
  const supplyChain = searchParams.get('supplyChain');
  const hasTutorial = searchParams.get('hasTutorial');

  let articles = memCache.get<Article[]>(CACHE_KEY);

  if (!articles) {
    articles = await fileCacheGet<Article[]>(CACHE_KEY);

    if (!articles) {
      try {
        articles = await aggregateAllSources();
        await fileCacheSet(CACHE_KEY, articles, FILE_TTL);
      } catch (err) {
        console.error('[News API] Aggregation failed:', err);
        return NextResponse.json(
          { error: 'Failed to fetch news', articles: [] },
          { status: 500 }
        );
      }
    }

    memCache.set(CACHE_KEY, articles, MEM_TTL);
  }

  // Apply 14-day age cutoff first (reduces DOM nodes, improves render perf)
  const cutoff = Date.now() - MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  let filtered = articles.filter(
    (a) => new Date(a.publishedAt).getTime() >= cutoff
  );

  if (category && category !== 'all') {
    filtered = filtered.filter((a) => a.category === category);
  }

  if (source && source !== 'all') {
    filtered = filtered.filter((a) => a.source === source);
  }

  if (search) {
    filtered = filtered.filter(
      (a) =>
        a.title.toLowerCase().includes(search) ||
        a.summary.toLowerCase().includes(search) ||
        (a.originalTitle?.toLowerCase().includes(search) ?? false)
    );
  }

  if (brand && brand !== 'all') {
    filtered = filtered.filter((a) => a.brand === brand);
  }

  if (sector && sector !== 'all') {
    filtered = filtered.filter((a) => a.sector === sector);
  }

  if (supplyChain === 'true') {
    filtered = filtered.filter((a) => a.isSupplyChain === true);
  }

  if (hasTutorial === 'true') {
    filtered = filtered.filter((a) => a.isTechnical || a.tutorial);
  }

  return NextResponse.json(
    {
      articles: filtered,
      total: filtered.length,
      cachedAt: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=1800',
      },
    }
  );
}
