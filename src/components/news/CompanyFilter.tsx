'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils/cn';

const BRANDS = [
  { value: 'all', label: '全部', emoji: '🌐' },
  { value: 'claude', label: 'Claude', emoji: '🟠' },
  { value: 'openai', label: 'OpenAI', emoji: '🟢' },
  { value: 'gemini', label: 'Gemini', emoji: '🔵' },
  { value: 'minimax', label: 'Minimax', emoji: '🟣' },
  { value: 'zhipu', label: '智谱 AI', emoji: '🔴' },
  { value: 'other', label: '其他模型', emoji: '⭐' },
];

export function CompanyFilter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeBrand = searchParams.get('brand') ?? 'all';

  function setBrand(brand: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (brand === 'all') {
      params.delete('brand');
    } else {
      params.set('brand', brand);
    }
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4">
      <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500 uppercase tracking-wider mb-3">
        选择 AI 公司
      </p>
      <div className="flex flex-wrap gap-2">
        {BRANDS.map((b) => (
          <button
            key={b.value}
            onClick={() => setBrand(b.value)}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all',
              activeBrand === b.value
                ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-600/30'
                : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-700'
            )}
          >
            <span>{b.emoji}</span>
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}
