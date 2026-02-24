'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const SECTORS = [
  { value: 'all', label: '全部供应链', emoji: '🌐' },
  { value: 'chip', label: '芯片/GPU', emoji: '🔲' },
  { value: 'compute', label: '算力/云计算', emoji: '💻' },
  { value: 'datacenter', label: '数据中心', emoji: '🏭' },
  { value: 'infrastructure', label: '基础设施', emoji: '🔧' },
  { value: 'investment', label: 'AI 产业投资', emoji: '💰' },
];

export function SupplyChainFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeSector = searchParams.get('sector') ?? 'all';

  function setSector(sector: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (sector === 'all') {
      params.delete('sector');
    } else {
      params.set('sector', sector);
    }
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4">
      <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-3">
        供应链板块
      </p>
      <div className="flex flex-wrap gap-2">
        {SECTORS.map((s) => (
          <button
            key={s.value}
            onClick={() => setSector(s.value)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all',
              activeSector === s.value
                ? 'bg-teal-600 text-white shadow-sm ring-2 ring-teal-600/30'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <span>{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-neutral-400 mt-3">
        覆盖 NVIDIA、AMD、TSMC、数据中心、算力基础设施等 AI 产业链资讯
      </p>
    </div>
  );
}
