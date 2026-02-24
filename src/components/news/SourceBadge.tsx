import { ArticleSource } from '@/types/article';
import { cn } from '@/lib/utils/cn';

const sourceColors: Record<ArticleSource, string> = {
  huggingface: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  arxiv: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  openai: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  anthropic: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300',
  deepmind: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  newsapi: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  theregister: 'bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-200',
  siliconangle: 'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300',
  'newsapi-supply': 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300',
  '36kr': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  jiqizhixin: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300',
  unknown: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400',
};

interface SourceBadgeProps {
  source: ArticleSource;
  label: string;
  className?: string;
}

export function SourceBadge({ source, label, className }: SourceBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap',
        sourceColors[source],
        className
      )}
    >
      {label}
    </span>
  );
}
