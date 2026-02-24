import { NextRequest, NextResponse } from 'next/server';
import { generateTutorial } from '@/lib/ai/claude';
import { memCache } from '@/lib/cache/memoryCache';
import { fileCacheGet, fileCacheSet } from '@/lib/cache/fileCache';

const TUTORIAL_TTL_MEM = 24 * 60 * 60;
const TUTORIAL_TTL_FILE = 7 * 24 * 60 * 60;

export async function POST(request: NextRequest) {
  let body: {
    articleId?: string;
    title?: string;
    summary?: string;
    url?: string;
    category?: string;
    isTechnical?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { articleId, title, summary, url, category, isTechnical } = body;

  if (!articleId || !title) {
    return NextResponse.json(
      { error: 'articleId and title are required' },
      { status: 400 }
    );
  }

  if (!isTechnical) {
    return NextResponse.json(
      { error: 'Tutorial generation only available for technical articles' },
      { status: 400 }
    );
  }

  const cacheKey = `tutorial:${articleId}`;

  const cached =
    memCache.get(cacheKey) ?? (await fileCacheGet(cacheKey));
  if (cached) {
    return NextResponse.json({ tutorial: cached, fromCache: true });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY is not configured on the server' },
      { status: 503 }
    );
  }

  try {
    const tutorial = await generateTutorial({
      title: title!,
      summary: summary ?? '',
      url: url ?? '',
      category: category ?? 'technical-update',
    });

    memCache.set(cacheKey, tutorial, TUTORIAL_TTL_MEM);
    await fileCacheSet(cacheKey, tutorial, TUTORIAL_TTL_FILE);

    return NextResponse.json({ tutorial, fromCache: false });
  } catch (error) {
    console.error('[Tutorial API] Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate tutorial. Please try again.' },
      { status: 500 }
    );
  }
}
