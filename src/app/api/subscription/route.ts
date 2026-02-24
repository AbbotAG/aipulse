import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteHandlerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseRouteHandlerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('email_subscriptions')
    .select('subscribed, frequency, last_sent_at, categories, brands')
    .eq('user_id', user.id)
    .single();

  if (error && error.code !== 'PGRST116') {
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }

  return NextResponse.json({ subscription: data ?? null });
}

export async function POST(request: NextRequest) {
  const supabase = await createSupabaseRouteHandlerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { subscribed?: boolean; frequency?: string; categories?: string[] | null; brands?: string[] | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { subscribed = true, frequency = 'daily', categories = null, brands = null } = body;

  if (!['immediate', 'daily', 'weekly'].includes(frequency)) {
    return NextResponse.json({ error: 'Invalid frequency' }, { status: 400 });
  }

  const validCategories = ['research-paper', 'industry-news', 'product-release', 'technical-update', 'general'];
  const validBrands = ['claude', 'openai', 'gemini', 'minimax', 'zhipu', 'other'];

  const filteredCategories = categories
    ? categories.filter((c) => validCategories.includes(c))
    : null;
  const filteredBrands = brands
    ? brands.filter((b) => validBrands.includes(b))
    : null;

  const { data, error } = await supabase
    .from('email_subscriptions')
    .upsert(
      {
        user_id: user.id,
        email: user.email!,
        subscribed,
        frequency,
        categories: filteredCategories?.length ? filteredCategories : null,
        brands: filteredBrands?.length ? filteredBrands : null,
      },
      { onConflict: 'user_id' }
    )
    .select('subscribed, frequency, last_sent_at, categories, brands')
    .single();

  if (error) {
    console.error('[Subscription] Upsert error:', error.message);
    return NextResponse.json({ error: 'Failed to save subscription' }, { status: 500 });
  }

  return NextResponse.json({ subscription: data });
}
