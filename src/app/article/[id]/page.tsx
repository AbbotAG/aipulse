import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ExternalLink, Calendar, User } from 'lucide-react';
import { aggregateAllSources } from '@/lib/fetchers/aggregator';
import { memCache } from '@/lib/cache/memoryCache';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';
import { Article } from '@/types/article';
import { SourceBadge } from '@/components/news/SourceBadge';
import { CategoryBadge } from '@/components/news/CategoryBadge';
import { TutorialGenerator } from '@/components/tutorial/TutorialGenerator';
import { FullContent } from '@/components/article/FullContent';
import { formatAbsolute, formatRelative } from '@/lib/utils/date';

const CACHE_KEY = 'news:feed:all';
const MEM_TTL = 15 * 60;
const FILE_TTL = 30 * 60;

async function getArticle(id: string): Promise<Article | null> {
  let articles = memCache.get<Article[]>(CACHE_KEY);

  if (!articles) {
    articles = await fileCacheGet<Article[]>(CACHE_KEY);
    if (!articles) {
      try {
        articles = await aggregateAllSources();
        await fileCacheSet(CACHE_KEY, articles, FILE_TTL);
      } catch {
        return null;
      }
    }
    memCache.set(CACHE_KEY, articles, MEM_TTL);
  }

  return articles.find((a) => a.id === id) ?? null;
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ArticlePage({ params }: PageProps) {
  const { id } = await params;
  const article = await getArticle(id);

  if (!article) notFound();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors mb-8"
      >
        <ArrowLeft size={16} />
        返回资讯列表
      </Link>

      {/* Article header */}
      <article>
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <SourceBadge source={article.source} label={article.sourceLabel} />
          <CategoryBadge category={article.category} />
          {article.isTechnical && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              技术文章
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-white leading-snug mb-4">
          {article.title}
        </h1>

        {/* Meta */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-500 dark:text-neutral-400 mb-6">
          <span className="flex items-center gap-1.5">
            <Calendar size={14} />
            <time title={article.publishedAt}>
              {formatAbsolute(article.publishedAt)} ({formatRelative(article.publishedAt)})
            </time>
          </span>
          {article.authors && article.authors.length > 0 && (
            <span className="flex items-center gap-1.5">
              <User size={14} />
              {article.authors.join(', ')}
            </span>
          )}
        </div>

        {/* Thumbnail */}
        {article.thumbnail && (
          <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden mb-6 border border-neutral-200 dark:border-neutral-800">
            <Image
              src={article.thumbnail}
              alt={article.title}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          </div>
        )}

        {/* Summary */}
        {article.summary && (
          <div className="bg-neutral-50 dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-5 mb-6">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider mb-2">
              文章摘要
            </p>
            <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
              {article.summary}
            </p>
          </div>
        )}

        {/* Full article content (scraped + translated) */}
        <FullContent articleUrl={article.url} />

        {/* Original article link */}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
        >
          <ExternalLink size={15} />
          阅读原文
        </a>

        {/* AI Tutorial */}
        <TutorialGenerator article={article} />
      </article>
    </div>
  );
}
