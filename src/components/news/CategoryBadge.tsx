import { ArticleCategory } from '@/types/article';
import { cn } from '@/lib/utils/cn';

const categoryConfig: Record<ArticleCategory, { label: string; className: string }> = {
  'research-paper': {
    label: '学术论文',
    className: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800',
  },
  'technical-update': {
    label: '技术更新',
    className: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 border border-blue-200 dark:border-blue-800',
  },
  'product-release': {
    label: '产品发布',
    className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
  },
  'industry-news': {
    label: '行业动态',
    className: 'bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400 border border-orange-200 dark:border-orange-800',
  },
  general: {
    label: '综合资讯',
    className: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700',
  },
};

interface CategoryBadgeProps {
  category: ArticleCategory;
  className?: string;
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const config = categoryConfig[category];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
