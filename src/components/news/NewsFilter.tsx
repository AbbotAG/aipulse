'use client';

import { ArticleCategory } from '@/types/article';
import { cn } from '@/lib/utils/cn';

interface FilterOption {
  value: string;
  label: string;
}

const CATEGORY_FILTERS: FilterOption[] = [
  { value: 'all', label: '全部' },
  { value: 'research-paper', label: '学术论文' },
  { value: 'technical-update', label: '技术更新' },
  { value: 'product-release', label: '产品发布' },
  { value: 'industry-news', label: '行业动态' },
  { value: 'general', label: '综合资讯' },
];

const SOURCE_FILTERS: FilterOption[] = [
  { value: 'all', label: '所有来源' },
  { value: 'huggingface', label: 'Hugging Face' },
  { value: 'arxiv', label: 'ArXiv' },
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'VentureBeat AI' },
  { value: 'deepmind', label: 'DeepMind' },
  { value: 'newsapi', label: '综合新闻' },
  { value: 'theregister', label: 'The Register' },
  { value: 'siliconangle', label: 'SiliconAngle' },
  { value: 'newsapi-supply', label: 'AI供应链' },
  { value: '36kr', label: '36氪' },
  { value: 'jiqizhixin', label: '机器之心' },
];

interface NewsFilterProps {
  category: string;
  source: string;
  onCategoryChange: (cat: string) => void;
  onSourceChange: (src: string) => void;
}

export function NewsFilter({
  category,
  source,
  onCategoryChange,
  onSourceChange,
}: NewsFilterProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2.5">
          分类筛选
        </p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onCategoryChange(opt.value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
                category === opt.value
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-2.5">
          来源筛选
        </p>
        <div className="flex flex-wrap gap-2">
          {SOURCE_FILTERS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSourceChange(opt.value)}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
                source === opt.value
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
