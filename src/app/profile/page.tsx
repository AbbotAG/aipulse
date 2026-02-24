import { redirect } from 'next/navigation';
import { User, Mail } from 'lucide-react';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { SubscriptionSettings } from '@/components/auth/SubscriptionSettings';

export const metadata = {
  title: '个人设置 — AIPulse',
};

export default async function ProfilePage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch existing subscription (null if none)
  const { data: subscription } = await supabase
    .from('email_subscriptions')
    .select('subscribed, frequency, last_sent_at, categories, brands')
    .eq('user_id', user.id)
    .single();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white mb-1">
          个人设置
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          管理你的账号与通知偏好
        </p>
      </div>

      {/* Account info */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
          <User size={16} className="text-neutral-400" />
          <h2 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
            账号信息
          </h2>
        </div>
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
              <User size={18} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                {user.email}
              </p>
              <p className="text-xs text-neutral-400 mt-0.5">
                注册于 {new Date(user.created_at).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Email subscription */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
          <Mail size={16} className="text-neutral-400" />
          <h2 className="font-semibold text-neutral-900 dark:text-neutral-100 text-sm">
            邮件订阅
          </h2>
        </div>
        <div className="px-5 py-5">
          <SubscriptionSettings
            initialSubscription={subscription ?? null}
          />
        </div>
      </section>
    </div>
  );
}
