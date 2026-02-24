import { Zap } from 'lucide-react';

export function Footer() {
  const sources = [
    'Hugging Face',
    'ArXiv',
    'OpenAI Blog',
    'VentureBeat AI',
    'DeepMind',
    'NewsAPI',
  ];

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 mt-16 py-10 bg-neutral-50 dark:bg-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="h-6 w-6 rounded-md bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Zap size={12} className="text-white" />
              </div>
              <span className="font-bold text-neutral-900 dark:text-white">
                AI<span className="text-blue-500">Pulse</span>
              </span>
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-sm">
              实时聚合 AI 领域最新资讯，并为技术文章自动生成开发者教程。
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2">
              数据来源
            </p>
            <div className="flex flex-wrap gap-2">
              {sources.map((s) => (
                <span
                  key={s}
                  className="text-xs px-2.5 py-1 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800 text-center text-xs text-neutral-400">
          教程由 Claude AI 自动生成 · 数据每 15 分钟刷新一次
        </div>
      </div>
    </footer>
  );
}
