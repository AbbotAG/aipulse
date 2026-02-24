'use client';

import { useState } from 'react';
import { Bell, BellOff, CheckCircle, Loader2, Tag, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface SubscriptionData {
  subscribed: boolean;
  frequency: string;
  last_sent_at: string | null;
  categories: string[] | null;
  brands: string[] | null;
}

interface SubscriptionSettingsProps {
  initialSubscription: SubscriptionData | null;
}

const FREQUENCY_OPTIONS = [
  {
    value: 'immediate',
    label: '即时通知',
    description: '每次有新文章时立即发送（每小时最多一次）',
  },
  {
    value: 'daily',
    label: '每日摘要',
    description: '每天汇总一次当日的新文章',
  },
  {
    value: 'weekly',
    label: '每周摘要',
    description: '每周汇总一次本周的精选文章',
  },
];

const CATEGORY_OPTIONS = [
  { value: 'research-paper', label: '研究论文', emoji: '📄' },
  { value: 'industry-news', label: '行业动态', emoji: '📰' },
  { value: 'product-release', label: '产品发布', emoji: '🚀' },
  { value: 'technical-update', label: '技术更新', emoji: '⚙️' },
  { value: 'general', label: '综合资讯', emoji: '🌐' },
];

const BRAND_OPTIONS = [
  { value: 'claude', label: 'Claude (Anthropic)', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  { value: 'openai', label: 'OpenAI', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'gemini', label: 'Google Gemini', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  { value: 'minimax', label: 'MiniMax', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
  { value: 'zhipu', label: '智谱 AI', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
];

function toggleArrayItem<T>(arr: T[], item: T): T[] {
  return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
}

export function SubscriptionSettings({ initialSubscription }: SubscriptionSettingsProps) {
  const [subscribed, setSubscribed] = useState(
    initialSubscription?.subscribed ?? false
  );
  const [frequency, setFrequency] = useState(
    initialSubscription?.frequency ?? 'daily'
  );
  // null means "all" — empty array treated as null (all)
  const [categories, setCategories] = useState<string[]>(
    initialSubscription?.categories ?? []
  );
  const [brands, setBrands] = useState<string[]>(
    initialSubscription?.brands ?? []
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSaved(false);

    try {
      const res = await fetch('/api/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscribed,
          frequency,
          categories: categories.length > 0 ? categories : null,
          brands: brands.length > 0 ? brands : null,
        }),
      });

      if (!res.ok) {
        throw new Error('保存失败');
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError('保存失败，请稍后重试');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toggle */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/50">
        <div className="flex items-center gap-3">
          {subscribed ? (
            <Bell size={20} className="text-blue-500" />
          ) : (
            <BellOff size={20} className="text-neutral-400" />
          )}
          <div>
            <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              接收邮件通知
            </p>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              当 AIPulse 有新文章时向你发送邮件
            </p>
          </div>
        </div>
        <button
          role="switch"
          aria-checked={subscribed}
          onClick={() => setSubscribed((v) => !v)}
          className={cn(
            'relative inline-flex h-6 w-11 flex-shrink-0 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
            subscribed ? 'bg-blue-600' : 'bg-neutral-200 dark:bg-neutral-700'
          )}
        >
          <span
            className={cn(
              'inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out mt-0.5',
              subscribed ? 'translate-x-5.5' : 'translate-x-0.5'
            )}
          />
        </button>
      </div>

      {subscribed && (
        <>
          {/* Frequency options */}
          <div>
            <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
              推送频率
            </p>
            <div className="space-y-2">
              {FREQUENCY_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    'flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all',
                    frequency === opt.value
                      ? 'border-blue-400 dark:border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                      : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600'
                  )}
                >
                  <input
                    type="radio"
                    name="frequency"
                    value={opt.value}
                    checked={frequency === opt.value}
                    onChange={() => setFrequency(opt.value)}
                    className="mt-0.5 accent-blue-600"
                  />
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                      {opt.label}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {opt.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Category filter */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Tag size={14} className="text-neutral-400" />
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                文章类型偏好
              </p>
              <span className="text-xs text-neutral-400">
                {categories.length === 0 ? '（全部）' : `已选 ${categories.length} 项`}
              </span>
            </div>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              不选代表接收所有类型，选择后仅推送选中的类型
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((opt) => {
                const selected = categories.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setCategories((prev) => toggleArrayItem(prev, opt.value))}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
                      selected
                        ? 'border-blue-400 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/30 dark:text-blue-300'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-600'
                    )}
                  >
                    <span>{opt.emoji}</span>
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand filter */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Building2 size={14} className="text-neutral-400" />
              <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                关注公司
              </p>
              <span className="text-xs text-neutral-400">
                {brands.length === 0 ? '（全部）' : `已选 ${brands.length} 家`}
              </span>
            </div>
            <p className="text-xs text-neutral-400 dark:text-neutral-500 mb-3">
              不选代表接收所有公司动态，选择后仅推送选中公司的相关文章
            </p>
            <div className="flex flex-wrap gap-2">
              {BRAND_OPTIONS.map((opt) => {
                const selected = brands.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBrands((prev) => toggleArrayItem(prev, opt.value))}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
                      selected
                        ? `border-transparent ${opt.color}`
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:border-neutral-600'
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter summary */}
          {(categories.length > 0 || brands.length > 0) && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-xs text-amber-700 dark:text-amber-400">
              <span className="font-medium">过滤规则：</span>
              {categories.length > 0 && brands.length > 0
                ? '同时满足所选类型且来自所选公司的文章'
                : categories.length > 0
                ? '仅推送所选类型的文章（不限公司）'
                : '仅推送所选公司的相关文章（不限类型）'}
            </div>
          )}
        </>
      )}

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-medium transition-all shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? '保存中...' : '保存设置'}
        </button>

        {saved && (
          <span className="flex items-center gap-1.5 text-sm text-green-600 dark:text-green-400">
            <CheckCircle size={15} />
            已保存
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-4 py-2">
          {error}
        </p>
      )}

      {initialSubscription?.last_sent_at && (
        <p className="text-xs text-neutral-400">
          上次发送：{new Date(initialSubscription.last_sent_at).toLocaleString('zh-CN')}
        </p>
      )}
    </div>
  );
}
