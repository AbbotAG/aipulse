'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { Newspaper, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const TABS = [
  { value: 'news', label: '资讯', icon: Newspaper },
  { value: 'tutorials', label: '教程', icon: BookOpen },
];

export function TabNav() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') ?? 'news';

  function setTab(tab: string) {
    const params = new URLSearchParams();
    params.set('tab', tab);
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-xl w-fit border border-neutral-200 dark:border-neutral-700">
      {TABS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          onClick={() => setTab(value)}
          className={cn(
            'inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all',
            activeTab === value
              ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200'
          )}
        >
          <Icon size={15} />
          {label}
        </button>
      ))}
    </div>
  );
}
