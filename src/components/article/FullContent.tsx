'use client';

import { useState, useEffect } from 'react';
import { ExternalLink, AlertCircle, Languages } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface FullContentProps {
  articleUrl: string;
}

export function FullContent({ articleUrl }: FullContentProps) {
  const [content, setContent] = useState<string | null>(null);
  const [translatedContent, setTranslatedContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  useEffect(() => {
    if (!articleUrl) {
      setLoading(false);
      setError('无效的文章链接');
      return;
    }

    fetch(`/api/article-content?url=${encodeURIComponent(articleUrl)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setContent(data.content ?? null);
          setTranslatedContent(data.translatedContent ?? null);
        }
      })
      .catch(() => setError('加载失败'))
      .finally(() => setLoading(false));
  }, [articleUrl]);

  if (loading) {
    return (
      <div className="mt-6 mb-8 space-y-3">
        <div className="flex items-center gap-2 mb-4">
          <div className="h-4 w-16 bg-neutral-200 dark:bg-neutral-700 rounded animate-pulse" />
          <div className="h-px flex-1 bg-neutral-200 dark:bg-neutral-700" />
        </div>
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton
            key={i}
            className={`h-4 ${i % 4 === 3 ? 'w-2/3' : i % 4 === 0 ? 'w-full' : 'w-11/12'}`}
          />
        ))}
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="my-6 flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
        <AlertCircle size={16} className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm text-amber-800 dark:text-amber-300">
            无法自动加载正文内容（部分网站限制访问）
          </p>
          <a
            href={articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 mt-2 text-xs text-amber-700 dark:text-amber-400 underline hover:no-underline"
          >
            <ExternalLink size={12} />
            点击前往原文阅读
          </a>
        </div>
      </div>
    );
  }

  const displayContent = showOriginal ? content : (translatedContent ?? content);
  const hasTranslation = translatedContent && translatedContent !== content;

  return (
    <div className="my-6">
      {/* Section header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
            正文内容
          </span>
          <div className="h-px w-16 bg-neutral-200 dark:bg-neutral-700" />
        </div>
        {hasTranslation && (
          <button
            onClick={() => setShowOriginal((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-neutral-500 dark:text-neutral-400 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 transition-all"
          >
            <Languages size={12} />
            {showOriginal ? '显示中文' : '查看原文'}
          </button>
        )}
      </div>

      {/* Article body rendered as Markdown */}
      <div className="prose prose-neutral dark:prose-invert prose-sm sm:prose-base max-w-none
        prose-headings:font-bold prose-headings:text-neutral-900 dark:prose-headings:text-white
        prose-h2:text-xl prose-h3:text-lg
        prose-p:text-neutral-700 dark:prose-p:text-neutral-300 prose-p:leading-relaxed
        prose-li:text-neutral-700 dark:prose-li:text-neutral-300
        prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
        prose-strong:text-neutral-900 dark:prose-strong:text-white
        prose-hr:border-neutral-200 dark:prose-hr:border-neutral-700
      ">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {displayContent}
        </ReactMarkdown>
      </div>
    </div>
  );
}
