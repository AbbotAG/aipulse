'use client';

import { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { BookOpen, ExternalLink, Sparkles, Loader2 } from 'lucide-react';
import { Article } from '@/types/article';
import { SourceBadge } from './SourceBadge';
import { CategoryBadge } from './CategoryBadge';
import { formatRelative } from '@/lib/utils/date';
import { cn } from '@/lib/utils/cn';
import type { InsightResult } from '@/app/api/insight/route';

interface NewsCardProps {
  article: Article;
  featured?: boolean;
}

// Rotating palette for label chips — assigned by index, not by dimension name
const LABEL_COLORS = [
  'text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-700',
  'text-sky-700    dark:text-sky-300    bg-sky-50    dark:bg-sky-950/60    border-sky-200    dark:border-sky-700',
  'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700',
  'text-amber-700  dark:text-amber-300  bg-amber-50  dark:bg-amber-950/60  border-amber-200  dark:border-amber-700',
  'text-rose-700   dark:text-rose-300   bg-rose-50   dark:bg-rose-950/60   border-rose-200   dark:border-rose-700',
  'text-teal-700   dark:text-teal-300   bg-teal-50   dark:bg-teal-950/60   border-teal-200   dark:border-teal-700',
];

function getDigest(summary: string): string {
  if (!summary) return '';
  const sentences = summary
    .split(/(?<=[。！？.!?])\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
  return sentences.slice(0, 2).join(' ').slice(0, 130);
}

export function NewsCard({ article, featured = false }: NewsCardProps) {
  const [insight, setInsight] = useState<InsightResult | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [showInsight, setShowInsight] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fetched = useRef(false);

  const digest = getDigest(article.summary);

  const fetchInsight = useCallback(async () => {
    if (fetched.current || insightLoading) return;
    fetched.current = true;
    setInsightLoading(true);
    try {
      const res = await fetch('/api/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: article.id,
          title: article.title,
          summary: article.summary,
          category: article.category,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setInsight(data.insight ?? null);
      }
    } catch {
      // silent — insight is progressive enhancement
    } finally {
      setInsightLoading(false);
    }
  }, [article.id, article.title, article.summary, article.category, insightLoading]);

  const handleMouseEnter = useCallback(() => {
    hoverTimer.current = setTimeout(() => {
      setShowInsight(true);
      fetchInsight();
    }, 380);
  }, [fetchInsight]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimer.current) {
      clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
    setShowInsight(false);
  }, []);

  return (
    <div
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative rounded-2xl border border-neutral-200 dark:border-neutral-800',
        'bg-white dark:bg-neutral-900',
        'hover:border-blue-400 dark:hover:border-blue-500',
        'hover:shadow-xl hover:shadow-blue-500/10',
        'transition-all duration-200',
        'flex flex-col overflow-hidden',
        featured && 'md:col-span-2'
      )}
    >
      {/* Thumbnail */}
      {article.thumbnail && (
        <div className="relative h-44 w-full overflow-hidden flex-shrink-0">
          <Image
            src={article.thumbnail}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized
          />
        </div>
      )}

      <div className="p-5 flex flex-col flex-1">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <SourceBadge source={article.source} label={article.sourceLabel} />
          <CategoryBadge category={article.category} />
          {article.isTechnical && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              <BookOpen size={10} />
              含教程
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 leading-snug mb-2 line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {article.title}
        </h3>

        {/* Digest */}
        {digest && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed mb-3 flex-1 line-clamp-3">
            {digest}
          </p>
        )}

        {/* ── Hover insight panel ── */}
        <div
          className={cn(
            'overflow-hidden transition-all duration-300 ease-in-out',
            showInsight ? 'max-h-[480px] opacity-100 mb-3' : 'max-h-0 opacity-0'
          )}
        >
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 overflow-hidden shadow-sm">

            {/* Panel header */}
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-neutral-100 dark:border-neutral-800 bg-gradient-to-r from-neutral-50 to-white dark:from-neutral-800/80 dark:to-neutral-900">
              <Sparkles size={12} className="text-blue-500 flex-shrink-0" />
              <span className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 tracking-wide">
                深度解读
              </span>
              {insightLoading && !insight && (
                <span className="ml-auto flex items-center gap-1 text-[11px] text-neutral-400">
                  <Loader2 size={10} className="animate-spin" />
                  AI 分析中
                </span>
              )}
            </div>

            {/* Loading skeleton */}
            {insightLoading && !insight && (
              <div className="p-3 space-y-3">
                {[80, 100, 90].map((w, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <div className="h-5 w-12 rounded-full bg-neutral-100 dark:bg-neutral-800 animate-pulse flex-shrink-0" />
                    <div
                      className="h-4 rounded bg-neutral-100 dark:bg-neutral-800 animate-pulse"
                      style={{ width: `${w}%` }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Dynamic dimension rows — Claude decides label and count */}
            {insight && insight.length > 0 && (
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {insight.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 px-3 py-2.5">
                    {/* Label chip — color assigned by position, not category */}
                    <span
                      className={cn(
                        'inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap flex-shrink-0 mt-0.5 leading-none',
                        LABEL_COLORS[idx % LABEL_COLORS.length]
                      )}
                    >
                      {item.label}
                    </span>
                    {/* Analysis text */}
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-neutral-100 dark:border-neutral-800">
          <time className="text-xs text-neutral-400 dark:text-neutral-500">
            {formatRelative(article.publishedAt)}
          </time>
          <div className="flex items-center gap-2">
            <Link
              href={`/article/${article.id}`}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              {article.isTechnical ? '查看教程' : '查看详情'}
            </Link>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
              aria-label="Open original article"
            >
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
