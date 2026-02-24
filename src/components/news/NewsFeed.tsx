'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { RefreshCw, Search, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Article } from '@/types/article';
import { NewsCard } from './NewsCard';
import { NewsFilter } from './NewsFilter';
import { NewsCardSkeleton } from '@/components/ui/Skeleton';

interface NewsFeedProps {
  section?: string;
}

export function NewsFeed({ section = 'all' }: NewsFeedProps) {
  const searchParams = useSearchParams();
  const brand = searchParams.get('brand') ?? 'all';
  const sector = searchParams.get('sector') ?? 'all';

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('all');
  const [source, setSource] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [total, setTotal] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.set('category', category);
      if (source !== 'all') params.set('source', source);
      if (debouncedSearch) params.set('search', debouncedSearch);

      // Section-based filters
      if (section === 'supply') {
        params.set('supplyChain', 'true');
      }
      if (section === 'company' && brand !== 'all') {
        params.set('brand', brand);
      }
      if (section === 'supply' && sector !== 'all') {
        params.set('sector', sector);
      }

      const res = await fetch(`/api/news?${params}`);
      if (!res.ok) throw new Error('Failed to fetch news');
      const data = await res.json();
      setArticles(data.articles ?? []);
      setTotal(data.total ?? 0);
    } catch {
      setError('无法加载新闻，请稍后重试。');
    } finally {
      setLoading(false);
    }
  }, [category, source, debouncedSearch, section, brand, sector]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchArticles();
    setRefreshing(false);
  }

  // Show category/source filter only in 'all' section
  const showFilter = section === 'all';

  return (
    <div className="space-y-6">
      {/* Search bar */}
      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            section === 'supply'
              ? '搜索 AI 供应链资讯...'
              : section === 'company'
              ? '搜索 AI 公司动态...'
              : '搜索 AI 资讯...'
          }
          className="w-full pl-11 pr-10 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category/Source filters (only in 全部 section) */}
      {showFilter && (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5">
          <NewsFilter
            category={category}
            source={source}
            onCategoryChange={setCategory}
            onSourceChange={setSource}
          />
        </div>
      )}

      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-neutral-900 dark:text-neutral-100">
            {loading ? '加载中...' : `${total} 篇资讯`}
          </h2>
          {!loading && debouncedSearch && (
            <p className="text-sm text-neutral-500 mt-0.5">
              搜索: &ldquo;{debouncedSearch}&rdquo;
            </p>
          )}
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading || refreshing}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          刷新
        </button>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 text-center">
          <p className="text-red-700 dark:text-red-400 font-medium">{error}</p>
          <button onClick={handleRefresh} className="mt-3 text-sm text-red-600 dark:text-red-400 underline">
            重试
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <NewsCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && articles.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-neutral-500 dark:text-neutral-400 text-lg">
            未找到符合条件的资讯
          </p>
          <button
            onClick={() => {
              setCategory('all');
              setSource('all');
              setSearch('');
            }}
            className="mt-4 text-blue-600 dark:text-blue-400 text-sm underline"
          >
            清除筛选条件
          </button>
        </div>
      )}

      {/* Article grid */}
      {!loading && !error && articles.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {articles.map((article, i) => (
            <NewsCard key={article.id} article={article} featured={i === 0} />
          ))}
        </div>
      )}
    </div>
  );
}
