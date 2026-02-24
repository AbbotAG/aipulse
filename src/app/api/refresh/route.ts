import { NextRequest, NextResponse } from 'next/server';
import { memCache } from '@/lib/cache/memoryCache';

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-refresh-secret');
  if (!process.env.REFRESH_SECRET || secret !== process.env.REFRESH_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  memCache.invalidatePattern('news:');
  return NextResponse.json({ success: true, clearedAt: new Date().toISOString() });
}
