import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { memCache } from '@/lib/cache/memoryCache';
import { fileCacheGet } from '@/lib/cache/fileCache';
import { aggregateAllSources } from '@/lib/fetchers/aggregator';
import { resend } from '@/lib/email/resend';
import { buildDigestEmail } from '@/lib/email/digestTemplate';
import type { Article } from '@/types/article';

const CACHE_KEY = 'news:feed:all';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aipulse.news';
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL ?? 'noreply@aipulse.news';

interface SubscriberRow {
  user_id: string;
  email: string;
  frequency: string;
  last_sent_at: string | null;
  categories: string[] | null;
  brands: string[] | null;
}

function filterArticlesForSubscriber(
  articles: Article[],
  sub: SubscriberRow
): Article[] {
  let filtered = articles;

  // Only articles newer than last sent
  const since = sub.last_sent_at ? new Date(sub.last_sent_at) : new Date(0);
  filtered = filtered.filter((a) => new Date(a.publishedAt) > since);

  // Category filter: if set, article must be in selected categories
  if (sub.categories && sub.categories.length > 0) {
    filtered = filtered.filter((a) => sub.categories!.includes(a.category));
  }

  // Brand filter: if set, article must have a matching brand
  if (sub.brands && sub.brands.length > 0) {
    filtered = filtered.filter((a) => a.brand && sub.brands!.includes(a.brand));
  }

  return filtered;
}

export async function POST(request: NextRequest) {
  // Protect with CRON_SECRET
  const authHeader = request.headers.get('authorization');
  if (!process.env.CRON_SECRET || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const now = new Date();

  // Query subscribers who are due for notification
  const { data: subscribers, error: dbError } = await supabase
    .from('email_subscriptions')
    .select('user_id, email, frequency, last_sent_at, categories, brands')
    .eq('subscribed', true)
    .or(
      [
        'frequency.eq.immediate',
        `and(frequency.eq.daily,or(last_sent_at.is.null,last_sent_at.lt.${new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString()}))`,
        `and(frequency.eq.weekly,or(last_sent_at.is.null,last_sent_at.lt.${new Date(now.getTime() - 6.95 * 24 * 60 * 60 * 1000).toISOString()}))`,
      ].join(',')
    );

  if (dbError) {
    console.error('[Cron] DB error:', dbError.message);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }

  if (!subscribers || subscribers.length === 0) {
    return NextResponse.json({ sent: 0, skipped: 0, reason: 'no subscribers due' });
  }

  // Fetch articles (try cache first)
  let articles: Article[] = memCache.get<Article[]>(CACHE_KEY) ?? [];
  if (articles.length === 0) {
    articles = (await fileCacheGet<Article[]>(CACHE_KEY)) ?? [];
  }
  if (articles.length === 0) {
    try {
      articles = await aggregateAllSources();
    } catch (err) {
      console.error('[Cron] Failed to fetch articles:', (err as Error).message);
      return NextResponse.json({ error: 'Failed to fetch articles' }, { status: 500 });
    }
  }

  let sent = 0;
  let skipped = 0;

  for (const sub of subscribers as SubscriberRow[]) {
    try {
      const newArticles = filterArticlesForSubscriber(articles, sub);

      if (newArticles.length === 0) {
        skipped++;
        continue;
      }

      const { html, text } = buildDigestEmail(newArticles, sub.frequency, SITE_URL);

      const frequencyLabel: Record<string, string> = {
        immediate: '新文章通知',
        daily: '每日 AI 资讯摘要',
        weekly: '每周 AI 精选',
      };
      const subject = `AIPulse ${frequencyLabel[sub.frequency] ?? '订阅通知'} · ${newArticles.length} 篇新文章`;

      const { error: sendError } = await resend.emails.send({
        from: `AIPulse <${FROM_EMAIL}>`,
        to: sub.email,
        subject,
        html,
        text,
      });

      if (sendError) {
        console.error(`[Cron] Send failed for ${sub.email}:`, sendError);
        skipped++;
        continue;
      }

      // Update last_sent_at
      await supabase
        .from('email_subscriptions')
        .update({ last_sent_at: now.toISOString() })
        .eq('user_id', sub.user_id);

      sent++;
    } catch (err) {
      console.error(`[Cron] Error for ${sub.email}:`, (err as Error).message);
      skipped++;
    }
  }

  console.log(`[Cron] Digest sent: ${sent}, skipped: ${skipped}`);
  return NextResponse.json({ sent, skipped, total: subscribers.length });
}
