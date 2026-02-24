import { Suspense } from 'react';
import { Zap, Brain, BookOpen } from 'lucide-react';
import { TabNav } from '@/components/news/TabNav';
import { SubNav } from '@/components/news/SubNav';
import { CompanyFilter } from '@/components/news/CompanyFilter';
import { SupplyChainFilter } from '@/components/news/SupplyChainFilter';
import { NewsFeed } from '@/components/news/NewsFeed';
import { TutorialFeed } from '@/components/tutorial/TutorialFeed';

interface PageProps {
  searchParams: Promise<{ tab?: string; section?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const { tab = 'news', section = 'all' } = await searchParams;
  const isTutorials = tab === 'tutorials';

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-8 sm:py-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-5 border border-blue-100 dark:border-blue-800">
          <Zap size={14} />
          实时 AI 资讯聚合平台
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 dark:text-white mb-4 tracking-tight">
          第一时间掌握{' '}
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI 前沿动态
          </span>
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 text-lg max-w-2xl mx-auto mb-7">
          聚合 HuggingFace、ArXiv、OpenAI、DeepMind 等权威来源，
          并为技术文章自动生成实用开发教程。
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { icon: Zap, text: '实时更新' },
            { icon: Brain, text: 'AI 智能分类' },
            { icon: BookOpen, text: '自动生成教程' },
          ].map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-sm text-neutral-600 dark:text-neutral-400 shadow-sm"
            >
              <Icon size={14} className="text-blue-500" />
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* Top-level Tab Nav */}
      <Suspense fallback={<div className="h-11 w-48 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />}>
        <TabNav />
      </Suspense>

      {/* Content area */}
      {isTutorials ? (
        <TutorialFeed />
      ) : (
        <div className="space-y-5">
          {/* Section sub-nav */}
          <Suspense fallback={<div className="h-9 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 animate-pulse" />}>
            <SubNav />
          </Suspense>

          {/* Company brand pills */}
          {section === 'company' && (
            <Suspense fallback={<div className="h-9 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 animate-pulse" />}>
              <CompanyFilter />
            </Suspense>
          )}

          {/* Supply chain sector pills */}
          {section === 'supply' && (
            <Suspense fallback={<div className="h-9 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 animate-pulse" />}>
              <SupplyChainFilter />
            </Suspense>
          )}

          {/* News feed */}
          <Suspense fallback={<div className="h-64 w-full rounded-2xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />}>
            <NewsFeed section={section} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
