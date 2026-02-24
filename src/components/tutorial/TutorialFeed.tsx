'use client';

import { useState, useEffect, useCallback } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import { Article } from '@/types/article';
import { NewsCard } from '@/components/news/NewsCard';
import { NewsCardSkeleton } from '@/components/ui/Skeleton';

export function TutorialFeed() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchArticles = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch('/api/news?hasTutorial=true');
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setArticles(data.articles ?? []);
    } catch {
      setError('无法加载教程文章，请稍后重试。');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <BookOpen size={18} className="text-blue-500" />
            {loading ? '加载中...' : `${articles.length} 篇技术文章可生成教程`}
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            点击文章后，使用 Claude AI 为技术文章自动生成含代码示例的开发教程
          </p>
        </div>
        <button
          onClick={() => {
            setRefreshing(true);
            setLoading(true);
            fetchArticles();
          }}
          disabled={loading || refreshing}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700 disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} />
          刷新
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-5 text-center">
          <p className="text-red-700 dark:text-red-400">{error}</p>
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
          <div className="text-5xl mb-4">📚</div>
          <p className="text-neutral-500 dark:text-neutral-400">
            暂无可生成教程的技术文章
          </p>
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
