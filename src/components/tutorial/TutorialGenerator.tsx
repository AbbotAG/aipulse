'use client';

import { useState } from 'react';
import { Sparkles, BookOpen, Clock } from 'lucide-react';
import { Article, TutorialData } from '@/types/article';
import { TutorialContent } from './TutorialContent';
import { Spinner } from '@/components/ui/Spinner';
import { formatAbsolute } from '@/lib/utils/date';

interface TutorialGeneratorProps {
  article: Article;
}

export function TutorialGenerator({ article }: TutorialGeneratorProps) {
  const [tutorial, setTutorial] = useState<TutorialData | null>(
    article.tutorial ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!article.isTechnical) return null;

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/tutorial', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: article.id,
          title: article.title,
          summary: article.summary,
          url: article.url,
          category: article.category,
          isTechnical: article.isTechnical,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? `HTTP ${res.status}`);
      }

      const { tutorial: generated } = await res.json();
      setTutorial(generated);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : '教程生成失败，请稍后重试。'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/20 dark:via-indigo-950/20 dark:to-purple-950/20 border border-blue-200 dark:border-blue-800/50 overflow-hidden">
      <div className="px-6 py-4 border-b border-blue-200 dark:border-blue-800/50 flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <BookOpen size={14} className="text-white" />
        </div>
        <h2 className="font-bold text-blue-900 dark:text-blue-100 text-lg">
          AI 生成技术教程
        </h2>
        {tutorial && (
          <span className="ml-auto flex items-center gap-1.5 text-xs text-blue-500 dark:text-blue-400">
            <Clock size={12} />
            {formatAbsolute(tutorial.generatedAt)}
          </span>
        )}
      </div>

      <div className="p-6">
        {tutorial ? (
          <TutorialContent content={tutorial.content} />
        ) : (
          <div className="text-center py-10">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/40 dark:to-purple-900/40 flex items-center justify-center mx-auto mb-4">
              <Sparkles size={28} className="text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
              获取开发者教程
            </h3>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6 max-w-md mx-auto">
              这是一篇技术性文章。点击下方按钮，Claude AI 将为你生成包含代码示例的实用开发教程。
            </p>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-xl transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Spinner size="sm" />
                  <span>正在生成教程...</span>
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>生成技术教程</span>
                </>
              )}
            </button>
            {error && (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-4 py-2">
                {error}
              </p>
            )}
            {loading && (
              <p className="mt-3 text-xs text-neutral-400">
                Claude AI 正在分析文章并撰写教程，约需 10-20 秒...
              </p>
            )}
          </div>
        )}
      </div>

      {tutorial && (
        <div className="px-6 py-3 border-t border-blue-200/60 dark:border-blue-800/30 bg-blue-50/50 dark:bg-blue-950/20 flex items-center justify-between">
          <span className="text-xs text-neutral-400">
            由 {tutorial.modelUsed} 生成
            {tutorial.tokenCount && ` · ${tutorial.tokenCount} tokens`}
          </span>
          <button
            onClick={() => {
              setTutorial(null);
              setError(null);
            }}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            重新生成
          </button>
        </div>
      )}
    </section>
  );
}
