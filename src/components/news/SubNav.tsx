'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const SECTIONS = [
  { value: 'all', label: '全部资讯' },
  { value: 'company', label: '🤖 AI 公司专题' },
  { value: 'supply', label: '⚡ AI 供应链' },
];

export function SubNav() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeSection = searchParams.get('section') ?? 'all';

  function setSection(section: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', 'news');
    params.set('section', section);
    // Reset brand/sector when switching sections
    params.delete('brand');
    params.delete('sector');
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
      {SECTIONS.map((s) => (
        <button
          key={s.value}
          onClick={() => setSection(s.value)}
          className={cn(
            'px-4 py-2 text-sm font-medium rounded-full whitespace-nowrap transition-all',
            activeSection === s.value
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
